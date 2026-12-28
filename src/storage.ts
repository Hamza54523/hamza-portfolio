import JSZip from "jszip";
import { Asset, Site, SiteSchema, assetURL, clone, uid } from "./model";
const DRAFT = "mhs-studio:draft:v1",
  VERSIONS = "mhs-studio:versions:v1";
export type Version = { id: string; date: string; label: string; site: Site };
function parseSite(raw: unknown): Site {
  return SiteSchema.parse(raw);
}
export function loadDraft(): Site | null {
  const raw = localStorage.getItem(DRAFT);
  return raw ? parseSite(JSON.parse(raw)) : null;
}
export function saveDraft(site: Site) {
  localStorage.setItem(DRAFT, JSON.stringify(parseSite(site)));
}
export function clearDraft() {
  localStorage.removeItem(DRAFT);
}
export function versions(): Version[] {
  const raw = localStorage.getItem(VERSIONS);
  if (!raw) return [];
  const result = JSON.parse(raw);
  if (!Array.isArray(result)) throw Error("Invalid saved version history");
  return result
    .slice(0, 12)
    .map((v) => ({
      id: String(v.id),
      date: String(v.date),
      label: String(v.label),
      site: parseSite(v.site),
    }));
}
export function checkpoint(site: Site, label: string) {
  const v: Version = {
    id: uid(),
    date: new Date().toISOString(),
    label,
    site: parseSite(site),
  };
  localStorage.setItem(
    VERSIONS,
    JSON.stringify([v, ...versions()].slice(0, 12)),
  );
  return v;
}
const MAX_FILE = 6 * 1024 * 1024,
  MAX_TOTAL = 30 * 1024 * 1024;
const ext: Record<Asset["type"], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
};
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("mhs-studio-media", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("media");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error || Error("Media database unavailable"));
  });
}
async function put(files: { id: string; blob: Blob }[]) {
  const d = await db();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = d.transaction("media", "readwrite");
      files.forEach((f) => tx.objectStore("media").put(f.blob, f.id));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || Error("Unable to store media"));
      tx.onabort = () => reject(tx.error || Error("Media write aborted"));
    });
  } finally {
    d.close();
  }
}
async function get(id: string): Promise<Blob> {
  const d = await db();
  try {
    return await new Promise((resolve, reject) => {
      const r = d.transaction("media", "readonly").objectStore("media").get(id);
      r.onsuccess = () =>
        r.result instanceof Blob
          ? resolve(r.result)
          : reject(Error("Missing media: " + id));
      r.onerror = () => reject(r.error);
    });
  } finally {
    d.close();
  }
}
export async function readAsset(a: Asset): Promise<Blob> {
  if (!a.path) return get(a.id);
  const response = await fetch(assetURL(a)!);
  if (!response.ok) throw Error("Missing source asset: " + a.name);
  return response.blob();
}
async function verify(blob: Blob, type: Asset["type"]) {
  if (blob.size < 1 || blob.size > MAX_FILE)
    throw Error("Files must be between 1 byte and 6 MB.");
  if (!Object.hasOwn(ext, type))
    throw Error("Use PNG, JPG, WebP, GIF or PDF only.");
  const b = new Uint8Array(await blob.slice(0, 16).arrayBuffer()),
    ascii = String.fromCharCode(...b);
  if (
    !(type === "image/png"
      ? b[0] === 137 && ascii.slice(1, 4) === "PNG"
      : type === "image/jpeg"
        ? b[0] === 255 && b[1] === 216 && b[2] === 255
        : type === "image/webp"
          ? ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP"
          : type === "image/gif"
            ? ascii.startsWith("GIF87a") || ascii.startsWith("GIF89a")
            : ascii.startsWith("%PDF-"))
  )
    throw Error("File signature does not match its type.");
  if (type.startsWith("image/")) {
    const image = await createImageBitmap(blob);
    if (image.width * image.height > 30000000) {
      image.close();
      throw Error("Image dimensions are too large.");
    }
    image.close();
  }
}
function limit(site: Site) {
  if (site.assets.reduce((n, a) => n + a.size, 0) > MAX_TOTAL)
    throw Error(
      "Media library limit: 30 MB. Delete unused files or reduce file size.",
    );
}
export async function upload(file: File, site: Site): Promise<Asset> {
  if (site.assets.length >= 100) throw Error("Media library limit: 100 files.");
  const type = file.type as Asset["type"];
  await verify(file, type);
  const a: Asset = {
    id: uid(),
    name: file.name.slice(0, 160),
    type,
    size: file.size,
  };
  limit({ ...site, assets: [...site.assets, a] });
  await put([{ id: a.id, blob: file }]);
  return a;
}
export const blobToData = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
async function allAssets(site: Site) {
  limit(site);
  return Promise.all(
    site.assets.map(async (a) => {
      const blob = await readAsset(a);
      await verify(blob, a.type);
      if (blob.size !== a.size) throw Error("Asset size mismatch: " + a.name);
      return { a, blob };
    }),
  );
}
export async function exportJSON(site: Site) {
  const data = await allAssets(parseSite(site));
  download(
    new Blob(
      [
        JSON.stringify(
          {
            format: "mhs-studio-backup-v1",
            site,
            media: await Promise.all(
              data.map(async ({ a, blob }) => ({
                id: a.id,
                data: await blobToData(blob),
              })),
            ),
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    ),
    "portfolio-backup.json",
  );
}
export async function importJSON(file: File): Promise<Site> {
  if (file.size > 45 * 1024 * 1024) throw Error("Backup exceeds 45 MB.");
  const raw = JSON.parse(await file.text());
  if (raw.format !== "mhs-studio-backup-v1" || !Array.isArray(raw.media))
    throw Error("Choose a Studio JSON backup.");
  const site = parseSite(raw.site);
  limit(site);
  if (
    raw.media.length !== site.assets.length ||
    new Set(raw.media.map((m: { id: string }) => m.id)).size !==
      raw.media.length
  )
    throw Error("Invalid media manifest.");
  const map = new Map<string, string>();
  const blobs = await Promise.all(
    site.assets.map(async (a) => {
      const media = raw.media.find((m: { id: string }) => m.id === a.id);
      if (
        typeof media?.data !== "string" ||
        !media.data.startsWith("data:" + a.type + ";base64,") ||
        media.data.length > 9 * 1024 * 1024
      )
        throw Error("Invalid asset: " + a.name);
      const bytes = Uint8Array.from(atob(media.data.split(",")[1]), (c) =>
        c.charCodeAt(0),
      );
      const blob = new Blob([bytes], { type: a.type });
      await verify(blob, a.type);
      if (blob.size !== a.size) throw Error("Incorrect asset size: " + a.name);
      const id = uid();
      map.set(a.id, id);
      return { id, blob };
    }),
  );
  const output = clone(site);
  output.assets = site.assets.map((a) => ({
    id: map.get(a.id)!,
    name: a.name,
    size: a.size,
    type: a.type,
  }));
  for (const p of output.pages)
    for (const s of p.sections) {
      if (s.content.image) s.content.image = map.get(s.content.image)!;
      if (s.content.file) s.content.file = map.get(s.content.file)!;
      for (const st of [s.style, s.responsive.tablet, s.responsive.mobile])
        if (st.backgroundImage)
          st.backgroundImage = map.get(st.backgroundImage)!;
      for (const i of s.content.items) {if (i.image) i.image = map.get(i.image)!; i.gallery=i.gallery.map(id=>map.get(id)!); }
    }
  const valid = parseSite(output);
  await put(blobs);
  return valid;
}
export async function publishPackage(site: Site) {
  const data = await allAssets(parseSite(site)),
    zip = new JSZip(),
    published = clone(site);
  for (const { a, blob } of data) {
    const path = "assets/" + a.id + "." + ext[a.type];
    published.assets.find((x) => x.id === a.id)!.path = path;
    zip.file("public/" + path, blob);
  }
  zip.file("public/content.json", JSON.stringify(published, null, 2));
  zip.file(
    "PUBLISH.md",
    "# Publish your portfolio\n\nExtract this ZIP into the cloned project root, merging the public folder. Run npm run build, then commit public/content.json and public/assets/. Push to GitHub; the included Pages workflow deploys the new build if Pages is configured for GitHub Actions. Check the deployed URL. Do not commit backups or tokens. The ZIP alone has not deployed anything.\n",
  );
  download(
    await zip.generateAsync({ type: "blob", compression: "DEFLATE" }),
    "portfolio-publication.zip",
  );
}
