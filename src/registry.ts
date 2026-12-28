import { Kind, Content, Item } from "./model";
export type Field = {
  key: keyof Content;
  label: string;
  multiline?: boolean;
  asset?: "image" | "pdf";
  url?: boolean;
};
export type ItemField = {
  key: Exclude<keyof Item, "gallery">;
  label: string;
  multiline?: boolean;
  asset?: "image";
  url?: boolean;
};
const title: Field = { key: "title", label: "Heading" },
  eyebrow: Field = { key: "eyebrow", label: "Eyebrow" },
  body: Field = { key: "body", label: "Description", multiline: true };
const image: Field = { key: "image", label: "Image", asset: "image" };
const button: Field[] = [
  { key: "buttonLabel", label: "Button label" },
  { key: "buttonHref", label: "Button link", url: true },
];
const common = [eyebrow, title, body],
  standard: ItemField[] = [
    { key: "title", label: "Title" },
    { key: "subtitle", label: "Subtitle" },
    { key: "body", label: "Description", multiline: true },
  ];
const itemLink: ItemField = { key: "href", label: "Link", url: true };
const itemImage: ItemField = {
  key: "image",
  label: "Screenshot / Image",
  asset: "image",
};
export const fields: Record<Kind, Field[]> = {
  hero: [
    ...common,
    image,
    ...button,
    { key: "secondaryLabel", label: "Secondary button" },
    { key: "secondaryHref", label: "Secondary link", url: true },
  ],
  about: [...common, image],
  skills: common,
  education: common,
  experience: common,
  projects: common,
  certifications: common,
  statistics: common,
  testimonials: common,
  contact: [...common, ...button],
  footer: [title, body],
  text: common,
  image: [...common, image],
  button: [...common, ...button],
  divider: [],
  social: common,
  resume: [
    ...common,
    { key: "file", label: "CV / PDF", asset: "pdf" },
    { key: "buttonLabel", label: "Download label" },
  ],
};
export const itemFields: Partial<Record<Kind, ItemField[]>> = {
  about: standard,
  skills: [
    { key: "title", label: "Category" },
    { key: "tags", label: "Skills (comma separated)", multiline: true },
  ],
  education: standard,
  experience: standard,
  projects: [
    ...standard,
    { key: "tags", label: "Technologies (comma separated)" },
    itemImage,
    { key: "href", label: "GitHub / project link", url: true },
    { key: "demo", label: "Live demo link", url: true },
  ],
  certifications: [
    { key: "title", label: "Certificate" },
    { key: "subtitle", label: "Issuer" },
    itemLink,
  ],
  statistics: [
    { key: "title", label: "Value" },
    { key: "subtitle", label: "Label" },
    { key: "body", label: "Description" },
  ],
  testimonials: standard,
  contact: [
    { key: "title", label: "Contact label" },
    { key: "subtitle", label: "Value" },
    { key: "href", label: "URL / mailto / tel", url: true },
  ],
  footer: [...standard, itemLink],
  social: [
    { key: "title", label: "Platform" },
    { key: "subtitle", label: "Profile" },
    itemLink,
  ],
};
