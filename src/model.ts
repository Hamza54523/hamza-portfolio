import { z } from "zod";
export const TYPES = [
  "hero",
  "about",
  "skills",
  "education",
  "experience",
  "projects",
  "certifications",
  "statistics",
  "testimonials",
  "contact",
  "footer",
  "text",
  "image",
  "button",
  "divider",
  "social",
  "resume",
] as const;
export type Kind = (typeof TYPES)[number];
export const DEVICES = ["desktop", "tablet", "mobile"] as const;
export type Device = (typeof DEVICES)[number];
const Hex = z.string().regex(/^#[a-fA-F0-9]{6}$/);
const S = z.string().max(24000);
export const safeLink = (s: string) =>
  s === "" ||
  /^#[a-zA-Z0-9_-]+$/.test(s) ||
  /^\/(?!\/)[a-zA-Z0-9_/-]*$/.test(s) ||
  /^https?:\/\/[^\s]+$/i.test(s) ||
  /^mailto:[^\s<>]+$/i.test(s) ||
  /^tel:[+0-9() -]+$/i.test(s);
const Link = z
  .string()
  .max(2048)
  .refine(
    safeLink,
    "Use a valid https, http, mailto, tel or site-relative URL",
  );
const ID = z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/);
const StyleSchema = z
  .object({
    fontFamily: z.enum(["Inter", "Georgia", "Arial", "Monospace"]).optional(),
    headingSize: z.number().min(12).max(120).optional(),
    fontSize: z.number().min(10).max(40).optional(),
    fontWeight: z.enum(["400", "500", "600", "700", "800"]).optional(),
    lineHeight: z.number().min(0.9).max(3).optional(),
    letterSpacing: z.number().min(-3).max(10).optional(),
    textAlign: z.enum(["left", "center", "right"]).optional(),
    textColor: Hex.optional(),
    headingColor: Hex.optional(),
    background: Hex.optional(),
    gradientEnd: Hex.optional(),
    backgroundImage: ID.optional(),
    padding: z.number().min(0).max(180).optional(),
    margin: z.number().min(0).max(120).optional(),
    gap: z.number().min(0).max(100).optional(),
    radius: z.number().min(0).max(100).optional(),
    borderColor: Hex.optional(),
    borderWidth: z.number().min(0).max(12).optional(),
    shadow: z.enum(["none", "soft", "strong"]).optional(),
    opacity: z.number().min(0.1).max(1).optional(),
    width: z.number().min(20).max(100).optional(),
    maxWidth: z.number().min(240).max(1800).optional(),
    minHeight: z.number().min(0).max(1000).optional(),
    columns: z.number().int().min(1).max(4).optional(),
    layout: z.enum(["auto", "grid", "flex"]).optional(),
    align: z.enum(["start", "center", "end", "stretch"]).optional(),
    justify: z.enum(["start", "center", "end", "space-between"]).optional(),
    imageSize: z.number().min(60).max(600).optional(),
    imageRadius: z.number().min(0).max(100).optional(),
    imagePosition: z.enum(["left", "right", "top"]).optional(),
    imageFit: z.enum(["cover", "contain"]).optional(),
  })
  .strict();
export type Style = z.infer<typeof StyleSchema>;
const ItemSchema = z
  .object({
    id: ID,
    title: S,
    subtitle: S,
    body: S,
    tags: S,
    image: ID.or(z.literal("")),
    gallery: z.array(ID).max(12).default([]),
    href: Link,
    demo: Link,
  })
  .strict();
export type Item = z.infer<typeof ItemSchema>;
const ContentSchema = z
  .object({
    eyebrow: S,
    title: S,
    body: S,
    image: ID.or(z.literal("")),
    file: ID.or(z.literal("")),
    buttonLabel: S,
    buttonHref: Link,
    secondaryLabel: S,
    secondaryHref: Link,
    items: z.array(ItemSchema).max(100),
  })
  .strict();
export type Content = z.infer<typeof ContentSchema>;
const SectionSchema = z
  .object({
    id: ID,
    type: z.enum(TYPES),
    name: S,
    hidden: z.boolean(),
    content: ContentSchema,
    style: StyleSchema,
    responsive: z.object({ tablet: StyleSchema, mobile: StyleSchema }).strict(),
  })
  .strict();
export type Section = z.infer<typeof SectionSchema>;
const PageSchema = z
  .object({
    id: ID,
    name: z.string().min(1).max(80),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(80)
      .refine(
        (x) =>
          ![
            "admin",
            "assets",
            "preview",
            "content-json",
            "404",
            "legacy",
          ].includes(x),
        "Reserved slug",
      ),
    hidden: z.boolean(),
    sections: z.array(SectionSchema).max(100),
  })
  .strict();
export type Page = z.infer<typeof PageSchema>;
const AssetSchema = z
  .object({
    id: ID,
    name: z.string().min(1).max(160),
    type: z.enum([
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "application/pdf",
    ]),
    size: z
      .number()
      .int()
      .min(1)
      .max(6 * 1024 * 1024),
    path: z
      .string()
      .regex(/^assets\/[a-zA-Z0-9_.-]+$/)
      .optional(),
  })
  .strict();
export type Asset = z.infer<typeof AssetSchema>;
const ThemeSchema = z
  .object({
    primary: Hex,
    secondary: Hex,
    background: Hex,
    surface: Hex,
    text: Hex,
    muted: Hex,
    accent: Hex,
    fontFamily: z.enum(["Inter", "Georgia", "Arial", "Monospace"]),
    radius: z.number().min(0).max(32),
    spacing: z.number().min(0.5).max(2),
    buttonStyle: z.enum(["solid", "outline", "rounded"]),
  })
  .strict();
export type Theme = z.infer<typeof ThemeSchema>;
export const SiteSchema = z
  .object({
    version: z.literal(1),
    title: z.string().min(1).max(120),
    brand: z.string().min(1).max(40),
    homepage: ID,
    theme: ThemeSchema,
    assets: z.array(AssetSchema).max(100),
    pages: z.array(PageSchema).min(1).max(40),
  })
  .strict()
  .superRefine((site, ctx) => {
    const ids = new Set<string>(),
      slugs = new Set<string>(),
      assetIds = new Set(site.assets.map((x) => x.id));
    const unique = (id: string) => {
      if (ids.has(id))
        ctx.addIssue({ code: "custom", message: "Duplicate ID: " + id });
      ids.add(id);
    };
    site.assets.forEach((a) => unique(a.id));
    for (const p of site.pages) {
      unique(p.id);
      if (slugs.has(p.slug))
        ctx.addIssue({
          code: "custom",
          message: "Duplicate page slug: " + p.slug,
        });
      slugs.add(p.slug);
      p.sections.forEach((s) => {
        unique(s.id);
        s.content.items.forEach((i) => unique(i.id));
        for (const id of [
          s.content.image,
          s.content.file,
          s.style.backgroundImage,
          s.responsive.tablet.backgroundImage,
          s.responsive.mobile.backgroundImage,
          ...s.content.items.flatMap((i) => [i.image, ...i.gallery]),
        ]) {
          if (id && !assetIds.has(id))
            ctx.addIssue({ code: "custom", message: "Unknown asset: " + id });
        }
      });
    }
    if (!site.pages.some((p) => p.id === site.homepage && !p.hidden))
      ctx.addIssue({
        code: "custom",
        message: "Homepage must be a visible page",
      });
  });
export type Site = z.infer<typeof SiteSchema>;
export const uid = () => crypto.randomUUID().replaceAll("-", "");
export const clone = <T>(x: T): T => structuredClone(x);
export const item = (v: Partial<Item> = {}): Item => ({
  id: uid(),
  title: "",
  subtitle: "",
  body: "",
  tags: "",
  image: "",
  gallery: [],
  href: "",
  demo: "",
  ...v,
});
export const content = (v: Partial<Content> = {}): Content => ({
  eyebrow: "",
  title: "",
  body: "",
  image: "",
  file: "",
  buttonLabel: "",
  buttonHref: "",
  secondaryLabel: "",
  secondaryHref: "",
  items: [],
  ...v,
});
export const LABELS: Record<Kind, string> = {
  hero: "Hero",
  about: "About",
  skills: "Skills",
  education: "Education",
  experience: "Experience",
  projects: "Projects",
  certifications: "Certifications",
  statistics: "Statistics",
  testimonials: "Testimonials",
  contact: "Contact",
  footer: "Footer",
  text: "Custom text",
  image: "Image",
  button: "Button",
  divider: "Divider",
  social: "Social links",
  resume: "Resume / CV",
};
export const newSection = (type: Kind): Section => ({
  id: uid(),
  type,
  name: LABELS[type],
  hidden: false,
  content: content({
    title: ["image", "divider", "footer", "button"].includes(type)
      ? ""
      : LABELS[type],
    body: type === "text" ? "Add your text here." : "",
    buttonLabel: type === "button" ? "Learn more" : "",
    items: [
      "projects",
      "skills",
      "education",
      "experience",
      "certifications",
      "statistics",
      "testimonials",
      "contact",
      "social",
    ].includes(type)
      ? [item()]
      : [],
  }),
  style: {},
  responsive: { tablet: {}, mobile: {} },
});
export const duplicateSection = (s: Section): Section => ({
  ...clone(s),
  id: uid(),
  name: s.name + " copy",
  content: {
    ...clone(s.content),
    items: s.content.items.map((i) => ({ ...clone(i), id: uid() })),
  },
});
export const effectiveStyle = (section: Section, device: Device) => ({
  ...section.style,
  ...(device === "desktop" ? {} : section.responsive[device]),
});
export const presets: Record<string, Theme> = {
  "Professional Dark": {
    primary: "#a9e9ba",
    secondary: "#1a2c24",
    background: "#101815",
    surface: "#19231e",
    text: "#f0f5ee",
    muted: "#a8b8ad",
    accent: "#c5f589",
    fontFamily: "Inter",
    radius: 16,
    spacing: 1,
    buttonStyle: "solid",
  },
  "Clean Light": {
    primary: "#20534b",
    secondary: "#e1eee8",
    background: "#f8faf7",
    surface: "#ffffff",
    text: "#162c26",
    muted: "#52635e",
    accent: "#a5d5b5",
    fontFamily: "Inter",
    radius: 16,
    spacing: 1,
    buttonStyle: "solid",
  },
  "Modern Blue": {
    primary: "#2563eb",
    secondary: "#eef2ff",
    background: "#f8fafc",
    surface: "#ffffff",
    text: "#17243e",
    muted: "#52647a",
    accent: "#76a8fa",
    fontFamily: "Inter",
    radius: 14,
    spacing: 1,
    buttonStyle: "rounded",
  },
  "Minimal Neutral": {
    primary: "#302c29",
    secondary: "#eae6df",
    background: "#fbf9f5",
    surface: "#ffffff",
    text: "#241f1d",
    muted: "#69635e",
    accent: "#bb9e83",
    fontFamily: "Georgia",
    radius: 6,
    spacing: 1,
    buttonStyle: "outline",
  },
};
export const base = import.meta.env?.BASE_URL || "/";
export const sitePath = (slug = "") =>
  base + (slug ? slug.replace(/^\/+|\/+$/g, "") + "/" : "");
export function resolveLink(url: string, site?: Site) {
  if (!safeLink(url) || !url) return undefined;
  if (url.startsWith("/")) {
    const slug = url.slice(1).replace(/\/$/, "");
    return site && site.pages.find((p) => p.id === site.homepage)?.slug === slug
      ? sitePath()
      : sitePath(slug);
  }
  return url;
}
export const assetURL = (a: Asset) => (a.path ? base + a.path : undefined);
export const move = <T>(xs: T[], from: number, to: number) => {
  const result = xs.slice();
  if (from < 0 || to < 0 || from >= result.length || to >= result.length)
    return xs;
  const [x] = result.splice(from, 1);
  result.splice(to, 0, x);
  return result;
};
export const refs = (site: Site, id: string) =>
  site.pages.some((p) =>
    p.sections.some((s) =>
      [
        s.content.image,
        s.content.file,
        s.style.backgroundImage,
        s.responsive.tablet.backgroundImage,
        s.responsive.mobile.backgroundImage,
        ...s.content.items.flatMap((i) => [i.image, ...i.gallery]),
      ].includes(id),
    ),
  );
