import { useCallback, useEffect, useRef, useState, ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  File,
  Files,
  FolderOpen,
  GripVertical,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Monitor,
  Palette,
  Plus,
  Redo2,
  Save,
  Settings,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  Upload,
  X,
  PanelLeft,
  PanelRight,
  ExternalLink,
  Info,
  Clock,
  AlertCircle,
  Type,
  Link2,
  SlidersHorizontal,
  Home,
  SquareDashedMousePointer,
} from "lucide-react";
import {
  Asset,
  Content,
  Device,
  Item,
  Kind,
  LABELS,
  Page,
  Section,
  Site,
  Style,
  Theme,
  TYPES,
  clone,
  duplicateSection,
  item,
  move,
  newSection,
  presets,
  refs,
  safeLink,
  sitePath,
  uid,
} from "./model";
import { Portfolio, Target } from "./Renderer";
import { fields, itemFields } from "./registry";
import { useAssetURLs } from "./assets";
import {
  checkpoint,
  clearDraft,
  exportJSON,
  importJSON,
  loadDraft,
  publishPackage,
  saveDraft,
  upload,
  versions,
  Version,
} from "./storage";
type Tab = "pages" | "layers" | "components" | "assets" | "styles" | "settings";
type Panel = "content" | "design";
const icons: Record<Tab, typeof Layers> = {
  pages: Files,
  layers: Layers,
  components: LayoutGrid,
  assets: ImageIcon,
  styles: Palette,
  settings: Settings,
};
const names: Record<Tab, string> = {
  pages: "Pages",
  layers: "Layers",
  components: "Components",
  assets: "Assets",
  styles: "Global styles",
  settings: "Settings",
};
const iconFor: Partial<Record<Kind, typeof Layers>> = {
  hero: SquareDashedMousePointer,
  image: ImageIcon,
  text: Type,
  button: Link2,
  divider: Layers,
  projects: LayoutGrid,
  resume: File,
  social: Link2,
  footer: Layers,
  contact: Info,
};
const fmt = (n: number) =>
  n >= 1024 * 1024
    ? (n / (1024 * 1024)).toFixed(1) + " MB"
    : Math.max(1, Math.round(n / 1024)) + " KB";
function Btn({
  label,
  children,
  onClick,
  disabled = false,
  active = false,
  className = "",
  title,
}: {
  label: string;
  children?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title || label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={"e-btn " + className + (active ? " active" : "")}
    >
      {children || label}
    </button>
  );
}
function Input({
  label,
  value,
  onChange,
  multiline = false,
  url = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  url?: boolean;
}) {
  const bad = url && !!value && !safeLink(value);
  return (
    <label className="field">
      <span>{label}</span>
      {multiline ? (
        <textarea
          aria-label={label}
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={bad}
        />
      )}{" "}
      {bad && (
        <small className="error-text">
          Enter a valid site path, https URL, mailto or tel link.
        </small>
      )}
    </label>
  );
}
function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { label: string; value: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
function Num({
  label,
  value,
  onChange,
  min = 0,
  max = 180,
  step = 1,
  placeholder = "Auto",
}: {
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        aria-label={label}
        type="number"
        value={value ?? ""}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        onChange={(e) =>
          onChange(
            e.target.value === ""
              ? undefined
              : Math.max(min, Math.min(max, Number(e.target.value))),
          )
        }
      />
    </label>
  );
}
function Color({
  label,
  value,
  onChange,
  defaultValue = "#ffffff",
  reset = true,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  defaultValue?: string;
  reset?: boolean;
}) {
  return (
    <label className="color-field">
      <span>{label}</span>
      <div className="color-widget">
        <input
          type="color"
          aria-label={label}
          value={value || defaultValue}
          onChange={(e) => onChange(e.target.value)}
        />
        <code>{value || "Default"}</code>
        {reset && value && (
          <button
            className="tiny-btn"
            aria-label={"Reset " + label}
            onClick={() => onChange(undefined)}
            type="button"
          >
            <X size={12} />
          </button>
        )}
      </div>
    </label>
  );
}
function Group({
  title,
  children,
  open = true,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="e-group" open={open}>
      <summary>
        {title}
        <ChevronDown size={14} />
      </summary>
      <div className="group-body">{children}</div>
    </details>
  );
}
function MediaField({
  label,
  value,
  kind,
  assets,
  urls,
  onChange,
  onUpload,
}: {
  label: string;
  value: string;
  kind: "image" | "pdf";
  assets: Asset[];
  urls: Record<string, string>;
  onChange: (v: string) => void;
  onUpload: (f: File) => Promise<string | undefined>;
}) {
  const input = useRef<HTMLInputElement>(null),
    asset = assets.find((a) => a.id === value);
  return (
    <div className="media-field">
      <label className="field">
        <span>{label}</span>
        <div className="media-preview">
          {asset && urls[asset.id] ? (
            kind === "image" ? (
              <img src={urls[asset.id]} alt={asset.name} />
            ) : (
              <div className="media-file">
                <File size={23} />
                {asset.name}
              </div>
            )
          ) : (
            <span>
              <ImageIcon size={20} /> No file selected
            </span>
          )}
        </div>
        <select
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">None</option>
          {assets
            .filter((a) =>
              kind === "image"
                ? a.type.startsWith("image/")
                : a.type === "application/pdf",
            )
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
        </select>
      </label>
      <Btn label={"Upload " + label} onClick={() => input.current?.click()}>
        <Upload size={14} /> Upload or replace
      </Btn>
      <input
        hidden
        ref={input}
        type="file"
        accept={
          kind === "image"
            ? "image/png,image/jpeg,image/gif,image/webp"
            : "application/pdf"
        }
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) {
            const id = await onUpload(f);
            if (id) onChange(id);
          }
        }}
      />
    </div>
  );
}
function StyleFields({
  section,
  device,
  site,
  urls,
  update,
  uploadFile,
}: {
  section: Section;
  device: Device;
  site: Site;
  urls: Record<string, string>;
  update: (key: keyof Style, value: Style[keyof Style] | undefined) => void;
  uploadFile: (f: File) => Promise<string | undefined>;
}) {
  const s = device === "desktop" ? section.style : section.responsive[device],
    opt = (values: string[]) => [
      { value: "", label: "Default" },
      ...values.map((value) => ({
        value,
        label: value.charAt(0).toUpperCase() + value.slice(1),
      })),
    ];
  const sel = (key: keyof Style, label: string, values: string[]) => (
    <Select
      label={label}
      value={String(s[key] ?? "")}
      options={opt(values)}
      onChange={(v) => update(key, v || undefined)}
    />
  );
  const num = (
    key: keyof Style,
    label: string,
    min: number,
    max: number,
    step = 1,
  ) => (
    <Num
      label={label}
      value={s[key] as number | undefined}
      min={min}
      max={max}
      step={step}
      onChange={(v) => update(key, v)}
    />
  );
  const color = (key: keyof Style, label: string, def: string) => (
    <Color
      label={label}
      value={s[key] as string | undefined}
      defaultValue={def}
      onChange={(v) => update(key, v)}
    />
  );
  return (
    <>
      <div className="panel-note">
        <Monitor size={14} />
        {device === "desktop"
          ? "Base styles · All devices"
          : device + " overrides · Base styles fill empty fields"}
      </div>
      {section.type !== "divider" && (
        <Group title="Typography">
          {sel("fontFamily", "Font family", [
            "Inter",
            "Georgia",
            "Arial",
            "Monospace",
          ])}
          <div className="field-pair">
            {num("headingSize", "Heading (px)", 12, 120)}
            {num("fontSize", "Text (px)", 10, 40)}
          </div>
          {sel("fontWeight", "Heading weight", [
            "400",
            "500",
            "600",
            "700",
            "800",
          ])}
          <div className="field-pair">
            {num("lineHeight", "Line height", 0.9, 3, 0.1)}
            {num("letterSpacing", "Tracking (px)", -3, 10, 0.1)}
          </div>
          {sel("textAlign", "Text alignment", ["left", "center", "right"])}
          {color("headingColor", "Heading color", site.theme.text)}
          {color("textColor", "Text color", site.theme.text)}
        </Group>
      )}
      <Group title="Spacing & layout">
        <div className="field-pair">
          {num("padding", "Padding (px)", 0, 180)}
          {num("margin", "Margin (px)", 0, 120)}
          {num("gap", "Gap (px)", 0, 100)}
          {num("width", "Width (%)", 20, 100)}
          {num("maxWidth", "Max width (px)", 240, 1800)}
          {num("minHeight", "Min height (px)", 0, 1000)}
        </div>
        {itemFields[section.type] && (
          <>
            {sel("layout", "Content layout", ["auto", "grid", "flex"])}
            {num("columns", "Columns", 1, 4)}
            {sel("align", "Align items", ["start", "center", "end", "stretch"])}
            {sel("justify", "Justify items", [
              "start",
              "center",
              "end",
              "space-between",
            ])}
          </>
        )}
      </Group>
      <Group title="Appearance">
        {color("background", "Background", site.theme.background)}
        {color("gradientEnd", "Gradient end", site.theme.secondary)}
        <MediaField
          label="Background image"
          value={s.backgroundImage || ""}
          kind="image"
          assets={site.assets}
          urls={urls}
          onChange={(v) => update("backgroundImage", v || undefined)}
          onUpload={uploadFile}
        />
        {color("borderColor", "Border color", site.theme.muted)}
        <div className="field-pair">
          {num("borderWidth", "Border (px)", 0, 12)}
          {num("radius", "Corner radius (px)", 0, 100)}
        </div>
        {sel("shadow", "Shadow", ["none", "soft", "strong"])}
        {num("opacity", "Opacity", 0.1, 1, 0.05)}
      </Group>
      {["hero", "image", "about", "projects"].includes(section.type) && (
        <Group title="Image">
          {num("imageSize", "Image width (px)", 60, 600)}
          {num("imageRadius", "Image radius (%)", 0, 100)}
          {section.type === "hero" &&
            sel("imagePosition", "Image position", ["left", "right", "top"])}
          {sel("imageFit", "Image fit", ["cover", "contain"])}
        </Group>
      )}
    </>
  );
}
export default function Editor({
  published,
  defaults,
}: {
  published: Site;
  defaults: Site;
}) {
  const [init] = useState(() => {
    try {
      return { site: loadDraft() || clone(published), error: "" };
    } catch {
      return {
        site: clone(published),
        error:
          "Saved draft could not be read. The published content is loaded; import a backup to recover.",
      };
    }
  });
  const [site, setSite] = useState(init.site),
    current = useRef(site),
    past = useRef<Site[]>([]),
    future = useRef<Site[]>([]);
  const [historyTick, setHistoryTick] = useState(0),
    [pageId, setPageId] = useState(site.homepage),
    [target, setTarget] = useState<Target | undefined>(),
    [tab, setTab] = useState<Tab>("layers"),
    [panel, setPanel] = useState<Panel>("content"),
    [device, setDevice] = useState<Device>("desktop"),
    [preview, setPreview] = useState(false),
    [toast, setToast] = useState(init.error),
    [status, setStatus] = useState("Draft ready"),
    [busy, setBusy] = useState(false),
    [versionsList, setVersionsList] = useState<Version[]>(() => {
      try {
        return versions();
      } catch {
        return [];
      }
    }),
    [leftOpen, setLeftOpen] = useState(window.innerWidth > 870),
    [rightOpen, setRightOpen] = useState(window.innerWidth > 870),
    [confirmBox, setConfirmBox] = useState<{
      title: string;
      body: string;
      action: () => void;
    } | null>(null),
    [dragging, setDragging] = useState<string>();
  const importInput = useRef<HTMLInputElement>(null),
    assetInput = useRef<HTMLInputElement>(null),
    saveTimer = useRef<number | undefined>(undefined),
    dragRef = useRef<string | undefined>(undefined);
  const page =
      site.pages.find((p) => p.id === pageId) ||
      site.pages.find((p) => p.id === site.homepage)!,
    section = page.sections.find((s) => s.id === target?.sectionId),
    urls = useAssetURLs(site.assets);
  const msg = useCallback((s: string) => setToast(s), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 6500);
    return () => clearTimeout(t);
  }, [toast]);
  const change = useCallback((update: (draft: Site) => void) => {
    const old = current.current,
      next = clone(old);
    update(next);
    if (JSON.stringify(next) === JSON.stringify(old)) return;
    past.current = [...past.current.slice(-59), old];
    future.current = [];
    current.current = next;
    setSite(next);
    setHistoryTick((v) => v + 1);
    setStatus("Unsaved changes");
  }, []);
  const replace = (next: Site) => change((s) => Object.assign(s, clone(next)));
  const undo = useCallback(() => {
    const last = past.current.pop();
    if (!last) return;
    future.current.unshift(current.current);
    current.current = last;
    setSite(last);
    setHistoryTick((v) => v + 1);
    setStatus("Unsaved changes");
  }, []);
  const redo = useCallback(() => {
    const next = future.current.shift();
    if (!next) return;
    past.current.push(current.current);
    current.current = next;
    setSite(next);
    setHistoryTick((v) => v + 1);
    setStatus("Unsaved changes");
  }, []);
  const save = useCallback(
    (manual = false) => {
      try {
        saveDraft(current.current);
        setStatus("Saved locally");
        if (manual) {
          checkpoint(current.current, "Manual save");
          setVersionsList(versions());
          msg("Draft saved and checkpoint created.");
        }
      } catch (e) {
        setStatus("Not saved");
        msg(
          "Save failed: " +
            (e instanceof Error ? e.message : "Storage unavailable"),
        );
      }
    },
    [msg],
  );
  useEffect(() => {
    if (status !== "Unsaved changes") return;
    saveTimer.current = window.setTimeout(() => save(false), 900);
    return () => window.clearTimeout(saveTimer.current);
  }, [site, save, status]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        save(true);
      } else if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      } else if (e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [save, undo, redo]);
  useEffect(() => {
    const fn = (e: BeforeUnloadEvent) => {
      if (status === "Unsaved changes" || status === "Not saved") {
        try {
          saveDraft(current.current);
        } catch {
          e.preventDefault();
          e.returnValue = "";
        }
      }
    };
    window.addEventListener("beforeunload", fn);
    return () => window.removeEventListener("beforeunload", fn);
  }, [status]);
  const select = (t: Target) => {
    setTarget(t);
    setPanel("content");
    setRightOpen(true);
    if (window.innerWidth <= 870) setLeftOpen(false);
  };
  useEffect(() => {
    if (!target?.sectionId) return;
    const el = document.querySelector(
      '.canvas-frame [data-section-id="' + target.sectionId + '"]',
    );
    if (el) el.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [target?.sectionId]);
  const goPage = (id: string) => {
    setPageId(id);
    setTarget(undefined);
  };
  const renameSlug = (raw: string) =>
    change((s) => {
      const p = s.pages.find((p) => p.id === page.id)!;
      const old = p.slug,
        next = raw.toLowerCase().replace(/[^a-z0-9-]/g, "-");
      p.slug = next;
      const replaceLink = (v: string) =>
        v === "/" + old || v === "/" + old + "/" ? "/" + next : v;
      for (const pp of s.pages)
        for (const sec of pp.sections) {
          sec.content.buttonHref = replaceLink(sec.content.buttonHref);
          sec.content.secondaryHref = replaceLink(sec.content.secondaryHref);
          for (const i of sec.content.items) {
            i.href = replaceLink(i.href);
            i.demo = replaceLink(i.demo);
          }
        }
    });
  const updatePage = (fn: (p: Page) => void) =>
    change((s) => {
      const p = s.pages.find((p) => p.id === page.id);
      if (p) fn(p);
    });
  const updateSection = (fn: (s: Section) => void, id = section?.id) =>
    updatePage((p) => {
      const s = p.sections.find((s) => s.id === id);
      if (s) fn(s);
    });
  const updateContent = (key: keyof Content, value: string) =>
    updateSection((s) => {
      if (key !== "items") s.content[key] = value;
    });
  const add = (type: Kind) => {
    const s = newSection(type);
    updatePage((p) => p.sections.push(s));
    select({ sectionId: s.id });
    setTab("layers");
    msg(LABELS[type] + " added");
  };
  const remove = (s: Section) =>
    setConfirmBox({
      title: "Delete " + s.name + "?",
      body: "This removes the section from the draft. You can undo this change.",
      action: () => {
        updatePage(
          (p) => (p.sections = p.sections.filter((x) => x.id !== s.id)),
        );
        setTarget(undefined);
      },
    });
  const duplicate = (s: Section) => {
    const next = duplicateSection(s);
    updatePage((p) =>
      p.sections.splice(
        p.sections.findIndex((x) => x.id === s.id) + 1,
        0,
        next,
      ),
    );
    select({ sectionId: next.id });
  };
  const shift = (id: string, direction: number) =>
    updatePage((p) => {
      const i = p.sections.findIndex((s) => s.id === id);
      p.sections = move(p.sections, i, i + direction);
    });
  const drop = (id: string) => {
    const from = dragRef.current;
    if (from && from !== id)
      updatePage(
        (p) =>
          (p.sections = move(
            p.sections,
            p.sections.findIndex((s) => s.id === from),
            p.sections.findIndex((s) => s.id === id),
          )),
      );
    dragRef.current = undefined;
    setDragging(undefined);
  };
  const startDrag = (id: string) => {
    dragRef.current = id;
    setDragging(id);
  };
  const uploadFile = async (f: File) => {
    try {
      setBusy(true);
      const asset = await upload(f, current.current);
      change((s) => s.assets.push(asset));
      msg("Uploaded " + asset.name);
      return asset.id;
    } catch (e) {
      msg("Upload failed: " + (e as Error).message);
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  const doTask = async (fn: () => Promise<void>, done: string) => {
    try {
      setBusy(true);
      await fn();
      msg(done);
    } catch (e) {
      msg("Operation failed: " + (e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const publish = () =>
    setConfirmBox({
      title: "Prepare publication package?",
      body: "This downloads your validated content and media. It does not publish to GitHub. Extract the package into the repository, build, commit, push, and verify GitHub Pages.",
      action: () =>
        void doTask(
          () => publishPackage(current.current),
          "Publication ZIP downloaded. Deploy it via GitHub Pages.",
        ),
    });
  const addPage = () => {
    let slug = "new-page",
      i = 1;
    while (site.pages.some((p) => p.slug === slug)) slug = "new-page-" + ++i;
    const p: Page = {
      id: uid(),
      name: "New page" + (i > 1 ? " " + i : ""),
      slug,
      hidden: false,
      sections: [],
    };
    change((s) => s.pages.push(p));
    goPage(p.id);
    setTab("pages");
    setPreview(false);
  };
  const duplicatePage = () => {
    let slug = page.slug + "-copy",
      i = 1;
    while (site.pages.some((p) => p.slug === slug))
      slug = page.slug + "-copy-" + ++i;
    const p: Page = {
      ...clone(page),
      id: uid(),
      name: page.name + " copy",
      slug,
      sections: page.sections.map(duplicateSection),
    };
    change((s) => s.pages.push(p));
    goPage(p.id);
  };
  const themeUpdate = <K extends keyof Theme>(k: K, v: Theme[K]) =>
    change((s) => {
      s.theme[k] = v;
    });
  const field = (f: (typeof fields)[Kind][number]) =>
    f.asset ? (
      <MediaField
        key={f.key}
        label={f.label}
        value={String(section!.content[f.key])}
        kind={f.asset}
        assets={site.assets}
        urls={urls}
        onChange={(v) => updateContent(f.key, v)}
        onUpload={uploadFile}
      />
    ) : (
      <Input
        key={f.key}
        label={f.label}
        value={String(section!.content[f.key])}
        multiline={f.multiline}
        url={f.url}
        onChange={(v) => updateContent(f.key, v)}
      />
    );
  const updateItem = (id: string, key: Exclude<keyof Item, "gallery">, v: string) =>
    updateSection((s) => {
      const i = s.content.items.find((i) => i.id === id);
      if (i && key !== "id") i[key] = v;
    });
  const activeItem = section?.content.items.find(
    (i) => i.id === target?.itemId,
  );
  const left = (
    <>
      <div className="side-header">
        <div>
          <small>WORKSPACE</small>
          <h2>{names[tab]}</h2>
        </div>
        {tab === "pages" && (
          <Btn label="Add page" onClick={addPage}>
            <Plus size={17} />
          </Btn>
        )}
        {tab === "layers" && (
          <Btn label="Add section" onClick={() => setTab("components")}>
            <Plus size={17} />
          </Btn>
        )}
        {tab === "assets" && (
          <Btn label="Upload asset" onClick={() => assetInput.current?.click()}>
            <Upload size={17} />
          </Btn>
        )}
      </div>
      {tab === "pages" && (
        <>
          <div className="side-list">
            {site.pages.map((p) => (
              <button
                key={p.id}
                className={"page-row " + (page.id === p.id ? "active" : "")}
                onClick={() => goPage(p.id)}
              >
                <File size={16} />
                <span>{p.name}</span>
                {p.id === site.homepage && <Home size={14} />}
                {p.hidden && <EyeOff size={14} />}
              </button>
            ))}
          </div>
          <Group title="Page settings">
            <Input
              label="Page name"
              value={page.name}
              onChange={(v) => updatePage((p) => (p.name = v))}
            />
            <Input label="URL slug" value={page.slug} onChange={renameSlug} />
            <p className="panel-note">
              {page.id === site.homepage ? "/" : "/" + page.slug + "/"}
            </p>
            {site.pages.some(
              (p) => p.id !== page.id && p.slug === page.slug,
            ) && <p className="error-text">Slug is already used.</p>}
            <Btn
              label="Set homepage"
              disabled={page.id === site.homepage}
              onClick={() =>
                change((s) => {
                  s.homepage = page.id;
                  s.pages.find((p) => p.id === page.id)!.hidden = false;
                })
              }
            >
              <Home size={15} /> Set as homepage
            </Btn>
            <Btn
              label={page.hidden ? "Show page" : "Hide page"}
              disabled={page.id === site.homepage}
              onClick={() => updatePage((p) => (p.hidden = !p.hidden))}
            >
              {page.hidden ? <Eye size={15} /> : <EyeOff size={15} />}{" "}
              {page.hidden ? "Show page" : "Hide page"}
            </Btn>
            <Btn label="Duplicate page" onClick={duplicatePage}>
              <Copy size={15} /> Duplicate page
            </Btn>
            <Btn
              label="Delete page"
              className="danger"
              disabled={page.id === site.homepage}
              onClick={() =>
                setConfirmBox({
                  title: "Delete " + page.name + "?",
                  body: "All sections on this page will be removed from the draft.",
                  action: () => {
                    change(
                      (s) =>
                        (s.pages = s.pages.filter((p) => p.id !== page.id)),
                    );
                    goPage(site.homepage);
                  },
                })
              }
            >
              <Trash2 size={15} /> Delete page
            </Btn>
          </Group>
        </>
      )}
      {tab === "layers" && (
        <>
          <div className="page-picker">
            <select
              aria-label="Current page"
              value={page.id}
              onChange={(e) => goPage(e.target.value)}
            >
              {site.pages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="layer-list">
            {page.sections.map((s, i) => {
              const I = iconFor[s.type] || LayoutGrid;
              return (
                <div key={s.id} className="layer-node">
                  <div
                    className={
                      "layer-row " +
                      (target?.sectionId === s.id ? "active " : "") +
                      (dragging === s.id ? "dragging" : "")
                    }
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", s.id);
                      e.dataTransfer.effectAllowed = "move";
                      startDrag(s.id);
                    }}
                    onDragEnd={() => {
                      dragRef.current = undefined;
                      setDragging(undefined);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      drop(s.id);
                    }}
                  >
                    <GripVertical size={15} className="drag-grip" />
                    <button
                      className="layer-name"
                      onClick={() => select({ sectionId: s.id })}
                    >
                      <I size={15} />
                      <span>{s.name}</span>
                    </button>
                    <Btn
                      label={(s.hidden ? "Show " : "Hide ") + s.name}
                      onClick={() =>
                        updateSection((x) => (x.hidden = !x.hidden), s.id)
                      }
                    >
                      {s.hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                    </Btn>
                    {target?.sectionId === s.id && (
                      <div className="layer-actions">
                        <Btn
                          label="Move section up"
                          disabled={i === 0}
                          onClick={() => shift(s.id, -1)}
                        >
                          <ArrowUp size={14} />
                        </Btn>
                        <Btn
                          label="Move section down"
                          disabled={i === page.sections.length - 1}
                          onClick={() => shift(s.id, 1)}
                        >
                          <ArrowDown size={14} />
                        </Btn>
                      </div>
                    )}
                  </div>
                  {target?.sectionId === s.id && (
                    <div className="layer-children">
                      {s.content.title && (
                        <button
                          onClick={() =>
                            select({ sectionId: s.id, field: "heading" })
                          }
                        >
                          <Type size={12} /> Heading
                        </button>
                      )}
                      {s.content.image && (
                        <button
                          onClick={() =>
                            select({ sectionId: s.id, field: "image" })
                          }
                        >
                          <ImageIcon size={12} /> Image
                        </button>
                      )}
                      {s.content.items.map((i) => (
                        <button
                          key={i.id}
                          onClick={() =>
                            select({
                              sectionId: s.id,
                              field: "item",
                              itemId: i.id,
                            })
                          }
                        >
                          <ChevronRight size={12} />
                          {i.title || "Item"}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <button className="add-section" onClick={() => setTab("components")}>
            <Plus size={16} /> Add section
          </button>
          <p className="sidebar-help">
            Drag a layer to reorder it. Select one to edit its content and
            design.
          </p>
        </>
      )}
      {tab === "components" && (
        <>
          <p className="sidebar-help">
            Insert a reusable section into {page.name}.
          </p>
          <div className="component-list">
            {TYPES.map((k) => {
              const I = iconFor[k] || LayoutGrid;
              return (
                <button key={k} onClick={() => add(k)}>
                  <I size={21} />
                  <span>{LABELS[k]}</span>
                  <Plus size={15} />
                </button>
              );
            })}
          </div>
        </>
      )}
      {tab === "assets" && (
        <>
          <input
            type="file"
            ref={assetInput}
            hidden
            accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void uploadFile(f);
            }}
          />
          <p className="sidebar-help">
            {site.assets.length} files ·{" "}
            {fmt(site.assets.reduce((n, a) => n + a.size, 0))} / 30 MB
          </p>
          <div className="asset-list">
            {site.assets.map((a) => (
              <div className="asset-card" key={a.id}>
                <div className="asset-thumb">
                  {a.type.startsWith("image/") && urls[a.id] ? (
                    <img src={urls[a.id]} alt={a.name} />
                  ) : (
                    <File size={25} />
                  )}
                </div>
                <input
                  aria-label={"Asset name " + a.name}
                  value={a.name}
                  onChange={(e) =>
                    change((s) => {
                      s.assets.find((x) => x.id === a.id)!.name =
                        e.target.value;
                    })
                  }
                />
                <small>
                  {a.type.split("/")[1].toUpperCase()} · {fmt(a.size)}
                </small>
                <div className="asset-actions">
                  {urls[a.id] && (
                    <a
                      className="e-btn"
                      href={urls[a.id]}
                      target="_blank"
                      rel="noreferrer"
                      title="Preview file"
                      aria-label={"Preview " + a.name}
                    >
                      <ExternalLink size={15} />
                    </a>
                  )}
                  <Btn
                    label={"Delete " + a.name}
                    onClick={() =>
                      refs(site, a.id)
                        ? msg(
                            "This asset is in use. Remove its references before deleting it.",
                          )
                        : setConfirmBox({
                            title: "Delete " + a.name + "?",
                            body: "It will no longer appear in the asset library. Undo remains available in this session.",
                            action: () =>
                              change(
                                (s) =>
                                  (s.assets = s.assets.filter(
                                    (x) => x.id !== a.id,
                                  )),
                              ),
                          })
                    }
                  >
                    <Trash2 size={15} />
                  </Btn>
                </div>
              </div>
            ))}
          </div>
          <p className="sidebar-help">
            Images and PDFs up to 6 MB each. Files are stored in this browser,
            not on a server. Export backups regularly.
          </p>
        </>
      )}
      {tab === "styles" && (
        <>
          <Group title="Theme presets">
            {Object.entries(presets).map(([name, p]) => (
              <button
                key={name}
                className="preset"
                onClick={() => change((s) => (s.theme = clone(p)))}
              >
                <div className="preset-colors">
                  <i style={{ background: p.background }} />
                  <i style={{ background: p.primary }} />
                  <i style={{ background: p.accent }} />
                </div>
                {name}
              </button>
            ))}
          </Group>
          <Group title="Color palette">
            {(
              [
                "primary",
                "secondary",
                "background",
                "surface",
                "text",
                "muted",
                "accent",
              ] as const
            ).map((k) => (
              <Color
                key={k}
                reset={false}
                label={k[0].toUpperCase() + k.slice(1)}
                value={site.theme[k]}
                onChange={(v) => v && themeUpdate(k, v)}
              />
            ))}
          </Group>
          <Group title="Typography & shape">
            <Select
              label="Font family"
              value={site.theme.fontFamily}
              options={["Inter", "Georgia", "Arial", "Monospace"].map(
                (value) => ({ value, label: value }),
              )}
              onChange={(v) =>
                themeUpdate("fontFamily", v as Theme["fontFamily"])
              }
            />
            <Num
              label="Corner radius"
              value={site.theme.radius}
              min={0}
              max={32}
              onChange={(v) => v !== undefined && themeUpdate("radius", v)}
            />
            <Num
              label="Spacing scale"
              value={site.theme.spacing}
              min={0.5}
              max={2}
              step={0.1}
              onChange={(v) => v !== undefined && themeUpdate("spacing", v)}
            />
            <Select
              label="Button style"
              value={site.theme.buttonStyle}
              options={["solid", "outline", "rounded"].map((value) => ({
                value,
                label: value,
              }))}
              onChange={(v) =>
                themeUpdate("buttonStyle", v as Theme["buttonStyle"])
              }
            />
          </Group>
        </>
      )}
      {tab === "settings" && (
        <>
          <Group title="Site identity">
            <Input
              label="Site title"
              value={site.title}
              onChange={(v) => change((s) => (s.title = v))}
            />
            <Input
              label="Brand / initials"
              value={site.brand}
              onChange={(v) => change((s) => (s.brand = v))}
            />
          </Group>
          <Group title="Backup & publishing">
            <Btn
              label="Export JSON backup"
              disabled={busy}
              onClick={() =>
                void doTask(
                  () => exportJSON(current.current),
                  "Backup downloaded",
                )
              }
            >
              <Download size={15} /> Export JSON backup
            </Btn>
            <Btn
              label="Import JSON backup"
              disabled={busy}
              onClick={() => importInput.current?.click()}
            >
              <Upload size={15} /> Import JSON backup
            </Btn>
            <Btn
              label="Download publication package"
              disabled={busy}
              onClick={publish}
            >
              <Download size={15} /> Publication package
            </Btn>
            <Btn
              label="Restore default website"
              className="danger"
              onClick={() =>
                setConfirmBox({
                  title: "Restore original defaults?",
                  body: "The current draft will be replaced with the original website content. Export a backup first.",
                  action: () => {
                    replace(defaults);
                    goPage(defaults.homepage);
                    msg("Default site restored as a draft.");
                  },
                })
              }
            >
              <Undo2 size={15} /> Restore defaults
            </Btn>
            <a
              className="e-btn"
              href={sitePath()}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={15} /> Open published site
            </a>
            <p className="sidebar-help">
              The public site uses source-controlled content. Local drafts are
              visible only in this browser. Access to /admin is not secure
              authentication.
            </p>
          </Group>
          <Group title="Saved checkpoints">
            {versionsList.length === 0 && (
              <p className="sidebar-help">Manual save creates a checkpoint.</p>
            )}
            {versionsList.map((v) => (
              <div className="version" key={v.id}>
                <Clock size={14} />
                <div>
                  <strong>{v.label}</strong>
                  <small>{new Date(v.date).toLocaleString()}</small>
                </div>
                <Btn
                  label={"Restore " + v.label + " " + v.date}
                  onClick={() =>
                    setConfirmBox({
                      title: "Restore checkpoint?",
                      body: "This replaces your current draft. You can undo afterwards.",
                      action: () => {
                        replace(v.site);
                        goPage(v.site.homepage);
                        msg("Checkpoint restored");
                      },
                    })
                  }
                >
                  <Undo2 size={14} />
                </Btn>
              </div>
            ))}
          </Group>
        </>
      )}
    </>
  );
  return (
    <div className="studio" data-history={historyTick}>
      <header className="studio-top">
        <div className="studio-brand">
          <span className="studio-logo">M</span>
          <div>
            <strong>Portfolio Studio</strong>
            <small>{site.title}</small>
          </div>
        </div>
        <div className="toolbar-group">
          <Btn
            label="Toggle left sidebar"
            onClick={() => {
              setLeftOpen(!leftOpen);
              if (!leftOpen && window.innerWidth <= 870) setRightOpen(false);
            }}
            active={leftOpen}
          >
            <PanelLeft size={17} />
          </Btn>
          <Btn label="Undo" disabled={!past.current.length} onClick={undo}>
            <Undo2 size={18} />
          </Btn>
          <Btn label="Redo" disabled={!future.current.length} onClick={redo}>
            <Redo2 size={18} />
          </Btn>
        </div>
        <div className="device-switch">
          {(
            [
              [Monitor, "desktop"],
              [Tablet, "tablet"],
              [Smartphone, "mobile"],
            ] as const
          ).map(([Icon, d]) => (
            <Btn
              key={d}
              label={d[0].toUpperCase() + d.slice(1) + " preview"}
              active={device === d}
              onClick={() => setDevice(d)}
            >
              <Icon size={17} />
            </Btn>
          ))}
        </div>
        <div className="toolbar-right">
          <span
            className={"save-status " + (status === "Not saved" ? "error" : "")}
          >
            <span />
            {status}
          </span>
          <Btn
            label="Toggle draft preview"
            active={preview}
            onClick={() => setPreview(!preview)}
          >
            <Eye size={17} />
            <span>Preview</span>
          </Btn>
          <Btn label="Save draft" onClick={() => save(true)}>
            <Save size={16} />
            <span>Save</span>
          </Btn>
          <Btn
            label="Publish"
            className="prominent"
            disabled={busy}
            onClick={publish}
          >
            Publish <ArrowUpRight size={15} />
          </Btn>
          <Btn
            label="Settings"
            onClick={() => {
              setTab("settings");
              setLeftOpen(true);
              if (window.innerWidth <= 870) setRightOpen(false);
            }}
          >
            <Settings size={18} />
          </Btn>
          <Btn
            label="Toggle inspector"
            onClick={() => {
              setRightOpen(!rightOpen);
              if (!rightOpen && window.innerWidth <= 870) setLeftOpen(false);
            }}
            active={rightOpen}
          >
            <PanelRight size={17} />
          </Btn>
        </div>
      </header>
      <div
        className={
          "studio-workspace " +
          (!leftOpen ? "left-closed " : "") +
          (!rightOpen ? "right-closed" : "")
        }
      >
        <div className="rail">
          {(Object.keys(icons) as Tab[]).map((t) => {
            const I = icons[t];
            return (
              <button
                key={t}
                className={tab === t && leftOpen ? "active" : ""}
                title={names[t]}
                aria-label={names[t]}
                onClick={() => {
                  setTab(t);
                  setLeftOpen(true);
                  if (window.innerWidth <= 870) setRightOpen(false);
                }}
              >
                <I size={20} />
              </button>
            );
          })}
          <a
            href={sitePath()}
            aria-label="Open public portfolio"
            title="Open public portfolio"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={19} />
          </a>
        </div>
        {leftOpen && <aside className="left-sidebar">{left}</aside>}
        <main className="editor-center">
          <div className="canvas-header">
            <div>
              <span className="canvas-dot" />
              <strong>{page.name}</strong>
              <ChevronRight size={14} />
              <span>{preview ? "Draft preview" : "Visual canvas"}</span>
            </div>
            <span className="canvas-size">
              {device === "desktop"
                ? "Desktop"
                : device === "tablet"
                  ? "Tablet · 768px"
                  : "Mobile · 390px"}
            </span>
          </div>
          <div className="canvas-scroll" onDragOver={(e) => e.preventDefault()}>
            <div className={"canvas-frame " + device} data-device={device}>
              <Portfolio
                site={site}
                page={page}
                urls={urls}
                device={device}
                selected={preview ? undefined : target}
                onSelect={preview ? undefined : select}
                onPage={goPage}
                onDrop={preview ? undefined : drop}
                onDrag={startDrag}
                preview
              />
            </div>
          </div>
          <div className="canvas-footer">
            <span>
              {preview
                ? "Draft preview — not published"
                : "Click any section to edit it visually"}
            </span>
            <span>{page.sections.length} sections</span>
          </div>
        </main>
        {rightOpen && (
          <aside className="inspector">
            <div className="side-header">
              <div>
                <small>INSPECTOR</small>
                <h2>{section ? section.name : "Page"}</h2>
              </div>
              {section && (
                <Btn
                  label="Deselect section"
                  onClick={() => setTarget(undefined)}
                >
                  <X size={17} />
                </Btn>
              )}
            </div>
            {section ? (
              <>
                <div className="inspector-tabs">
                  <button
                    className={panel === "content" ? "active" : ""}
                    onClick={() => setPanel("content")}
                  >
                    <Type size={15} /> Content
                  </button>
                  <button
                    className={panel === "design" ? "active" : ""}
                    onClick={() => setPanel("design")}
                  >
                    <SlidersHorizontal size={15} /> Design
                  </button>
                </div>
                <div className="inspector-scroll">
                  <Group title="Section">
                    <Input
                      label="Section name"
                      value={section.name}
                      onChange={(v) => updateSection((s) => (s.name = v))}
                    />
                    <div className="row-controls">
                      <Btn
                        label="Duplicate section"
                        onClick={() => duplicate(section)}
                      >
                        <Copy size={15} /> Duplicate
                      </Btn>
                      <Btn
                        label="Delete section"
                        className="danger"
                        onClick={() => remove(section)}
                      >
                        <Trash2 size={15} /> Delete
                      </Btn>
                    </div>
                    <Btn
                      label={section.hidden ? "Show section" : "Hide section"}
                      onClick={() =>
                        updateSection((s) => (s.hidden = !s.hidden))
                      }
                    >
                      {section.hidden ? (
                        <Eye size={15} />
                      ) : (
                        <EyeOff size={15} />
                      )}{" "}
                      {section.hidden ? "Show section" : "Hide section"}
                    </Btn>
                  </Group>
                  {panel === "content" ? (
                    <>
                      <Group title="Content">
                        {fields[section.type].map(field)}
                        {fields[section.type].length === 0 && (
                          <p className="sidebar-help">
                            Use Design to style this divider.
                          </p>
                        )}
                      </Group>
                      {itemFields[section.type] && (
                        <Group
                          title={
                            section.type === "projects"
                              ? "Project cards"
                              : "Items"
                          }
                        >
                          {section.content.items.map((i, idx) => (
                            <details
                              className="item-editor"
                              key={i.id}
                              open={
                                activeItem?.id === i.id ||
                                section.content.items.length === 1
                                  ? true
                                  : undefined
                              }
                            >
                              <summary
                                onClick={() =>
                                  setTarget({
                                    sectionId: section.id,
                                    field: "item",
                                    itemId: i.id,
                                  })
                                }
                              >
                                <ChevronDown size={13} />
                                {i.title || "Item " + (idx + 1)}
                              </summary>
                              <div>
                                {itemFields[section.type]!.map((f) =>
                                  f.asset ? (
                                    <MediaField
                                      key={f.key}
                                      label={f.label}
                                      value={i[f.key]}
                                      kind="image"
                                      assets={site.assets}
                                      urls={urls}
                                      onChange={(v) =>
                                        updateItem(i.id, f.key, v)
                                      }
                                      onUpload={uploadFile}
                                    />
                                  ) : (
                                    <Input
                                      key={f.key}
                                      label={f.label}
                                      value={i[f.key]}
                                      url={f.url}
                                      multiline={f.multiline}
                                      onChange={(v) =>
                                        updateItem(i.id, f.key, v)
                                      }
                                    />
                                  ),
                                )}
                                <div className="row-controls">
                                  <Btn
                                    label="Move item up"
                                    disabled={idx === 0}
                                    onClick={() =>
                                      updateSection(
                                        (s) =>
                                          (s.content.items = move(
                                            s.content.items,
                                            idx,
                                            idx - 1,
                                          )),
                                      )
                                    }
                                  >
                                    <ArrowUp size={14} />
                                  </Btn>
                                  <Btn
                                    label="Move item down"
                                    disabled={
                                      idx === section.content.items.length - 1
                                    }
                                    onClick={() =>
                                      updateSection(
                                        (s) =>
                                          (s.content.items = move(
                                            s.content.items,
                                            idx,
                                            idx + 1,
                                          )),
                                      )
                                    }
                                  >
                                    <ArrowDown size={14} />
                                  </Btn>
                                  <Btn
                                    label="Delete item"
                                    className="danger"
                                    onClick={() =>
                                      setConfirmBox({
                                        title: "Delete item?",
                                        body: "This item will be removed from the section.",
                                        action: () =>
                                          updateSection(
                                            (s) =>
                                              (s.content.items =
                                                s.content.items.filter(
                                                  (x) => x.id !== i.id,
                                                )),
                                          ),
                                      })
                                    }
                                  >
                                    <Trash2 size={14} /> Delete
                                  </Btn>
                                </div>
                              </div>
                            </details>
                          ))}
                          <Btn
                            label={
                              section.type === "projects"
                                ? "Add project"
                                : "Add item"
                            }
                            onClick={() => {
                              const i = item({
                                title:
                                  section.type === "projects"
                                    ? "New project"
                                    : "New item",
                              });
                              updateSection((s) => s.content.items.push(i));
                              setTarget({
                                sectionId: section.id,
                                field: "item",
                                itemId: i.id,
                              });
                            }}
                          >
                            <Plus size={15} />{" "}
                            {section.type === "projects"
                              ? "Add project"
                              : "Add item"}
                          </Btn>
                        </Group>
                      )}
                    </>
                  ) : (
                    <StyleFields
                      section={section}
                      device={device}
                      site={site}
                      urls={urls}
                      uploadFile={uploadFile}
                      update={(key, v) =>
                        updateSection((s) => {
                          const styles =
                            device === "desktop"
                              ? s.style
                              : s.responsive[device];
                          if (v === undefined) delete styles[key];
                          else Object.assign(styles, { [key]: v });
                        })
                      }
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="inspector-empty">
                <SquareDashedMousePointer size={32} />
                <strong>Select a section</strong>
                <p>
                  Click any section on the canvas or choose a layer to edit its
                  properties.
                </p>
                <Btn
                  label="Add a section"
                  onClick={() => {
                    setTab("components");
                    setLeftOpen(true);
                  }}
                >
                  <Plus size={15} /> Add a section
                </Btn>
              </div>
            )}
          </aside>
        )}
      </div>
      <input
        ref={importInput}
        hidden
        type="file"
        accept=".json,application/json"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f)
            setConfirmBox({
              title: "Import backup?",
              body: "This replaces the current draft with the selected backup, including its media. Undo is available in this session.",
              action: () =>
                void doTask(async () => {
                  const s = await importJSON(f);
                  replace(s);
                  goPage(s.homepage);
                }, "Backup imported as a draft"),
            });
        }}
      />
      {toast && (
        <div role="status" className="toast">
          <Info size={18} />
          <span>{toast}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={15} />
          </button>
        </div>
      )}
      {confirmBox && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setConfirmBox(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="dialog-title">{confirmBox.title}</h2>
            <p>{confirmBox.body}</p>
            <div className="modal-actions">
              <Btn label="Cancel" onClick={() => setConfirmBox(null)} />
              <Btn
                label="Confirm"
                className="prominent"
                onClick={() => {
                  const action = confirmBox.action;
                  setConfirmBox(null);
                  action();
                }}
              >
                Confirm
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
