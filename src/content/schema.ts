import { z } from "zod";

const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Expected 6-digit hex color");

export const lookSchema = z.object({
  hot: hexColorSchema,
  sky: hexColorSchema,
  blue: hexColorSchema,
  pink: hexColorSchema,
  rose: hexColorSchema,
  ink: hexColorSchema,
});

export const brandSchema = z.object({
  script: z.string(),
  name: z.string(),
  logo: z.string(),
  menu: z.string(),
  cta: z.string(),
});

export const heroSchema = z.object({
  title: z.string(),
  text: z.string(),
  button: z.string(),
  button2: z.string(),
  off: z.string(),
  low: z.string(),
  medium: z.string(),
  high: z.string(),
  photo: z.string(),
  alt: z.string(),
  startSpeed: z.number().min(0).max(3),
  gx: z.number().min(0).max(100),
  gy: z.number().min(0).max(100),
  gw: z.number().min(0).max(100),
  gh: z.number().min(0).max(100),
});

export const coolersSectionSchema = z.object({
  title: z.string(),
  text: z.string(),
});

export const roomSchema = z.object({
  title: z.string(),
  text: z.string(),
  length: z.string(),
  width: z.string(),
  hours: z.string(),
  rate: z.string(),
  maxLength: z.number().positive(),
  maxWidth: z.number().positive(),
  startLength: z.number().nonnegative(),
  startWidth: z.number().nonnegative(),
  startHours: z.number().positive().max(24),
  startRate: z.number().positive(),
  currency: z.string(),
  area: z.string(),
  fits: z.string(),
  short: z.string(),
  tip: z.string(),
  cost: z.string(),
  units: z.string(),
  unit: z.string(),
});

export const climateDaySchema = z.object({
  label: z.string(),
  temp: z.number(),
  humidity: z.number().min(0).max(100),
});

export const climateSchema = z.object({
  title: z.string(),
  text: z.string(),
  inLabel: z.string(),
  outLabel: z.string(),
  tempLabel: z.string(),
  humLabel: z.string(),
  note: z.string(),
  photo: z.string(),
  efficiency: z.number().min(1).max(100),
  startTemp: z.number(),
  startHum: z.number().min(0).max(100),
  days: z.array(climateDaySchema),
  good: z.string(),
  ok: z.string(),
  poor: z.string(),
});

export const titleTextSchema = z.object({
  title: z.string(),
  text: z.string(),
});

export const buildSchema = z.object({
  title: z.string(),
  text: z.string(),
  slider: z.string(),
  notes: z.array(titleTextSchema),
  parts: z.array(titleTextSchema),
});

export const orderSchema = z.object({
  title: z.string(),
  howMany: z.string(),
  note: z.string(),
  formTitle: z.string(),
  name: z.string(),
  phone: z.string(),
  city: z.string(),
  buyer: z.string(),
  send: z.string(),
  doneTitle: z.string(),
  doneText: z.string(),
  change: z.string(),
  buyers: z.array(z.string()),
  step: z.number().positive(),
  add: z.string(),
  loaded: z.string(),
  more: z.string(),
  empty: z.string(),
  whatsapp: z.string(),
  errEmpty: z.string(),
  errName: z.string(),
  errPhone: z.string(),
  errCity: z.string(),
  deliver: z.string(),
  buyingFor: z.string(),
  total: z.string(),
});

export const compareSchema = z.object({
  title: z.string(),
  first: z.string(),
  second: z.string(),
  model: z.string(),
  reach: z.string(),
});

export const faqItemSchema = z.object({
  q: z.string(),
  a: z.string(),
});

export const faqSchema = z.object({
  title: z.string(),
  items: z.array(faqItemSchema),
});

export const footerSchema = z.object({
  text: z.string(),
});

export const contactSchema = z.object({
  phone: z.string(),
  whatsapp: z.string(),
  email: z.string(),
  address: z.string(),
  hours: z.string(),
  missing: z.string(),
});

export const seoSchema = z.object({
  title: z.string(),
  description: z.string(),
});

export const sectionIdSchema = z.enum([
  "home",
  "coolers",
  "room",
  "climate",
  "build",
  "order",
  "compare",
  "faq",
]);

export const layoutItemSchema = z.object({
  id: sectionIdSchema,
  menu: z.string(),
  show: z.boolean(),
});

export const extraSpecSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const modelSchema = z.object({
  id: z.string(),
  name: z.string(),
  litres: z.number().nonnegative(),
  area: z.number().nonnegative(),
  throw: z.number().nonnegative(),
  watts: z.number().nonnegative(),
  fan: z.string(),
  finish: z.string(),
  dark: z.boolean(),
  airflow: z.string(),
  pads: z.string(),
  gauge: z.string(),
  best: z.string(),
  text: z.string(),
  photo: z.string(),
  order: z.number().nonnegative(),
  show: z.boolean(),
  extra: z.array(extraSpecSchema),
});

export const specKeySchema = z.enum([
  "litres",
  "area",
  "throw",
  "airflow",
  "watts",
  "fan",
  "pads",
  "gauge",
  "finish",
]);

export const specRowSchema = z.object({
  key: specKeySchema,
  label: z.string(),
  value: z.string(),
  card: z.boolean(),
  show: z.boolean(),
});

export const siteContentSchema = z.object({
  look: lookSchema,
  brand: brandSchema,
  hero: heroSchema,
  coolers: coolersSectionSchema,
  room: roomSchema,
  climate: climateSchema,
  build: buildSchema,
  order: orderSchema,
  compare: compareSchema,
  faq: faqSchema,
  footer: footerSchema,
  contact: contactSchema,
  seo: seoSchema,
  layout: z.array(layoutItemSchema),
  models: z.array(modelSchema),
  specs: z.array(specRowSchema),
});

export const enquiryStatusSchema = z.enum([
  "New",
  "Contacted",
  "Quoted",
  "Won",
  "Lost",
]);

export const enquirySchema = z.object({
  id: z.number(),
  at: z.string(),
  name: z.string(),
  phone: z.string(),
  city: z.string(),
  buyer: z.string(),
  order: z.string(),
  total: z.number(),
  status: enquiryStatusSchema,
  note: z.string(),
});

export type LookColors = z.infer<typeof lookSchema>;
export type SectionId = z.infer<typeof sectionIdSchema>;
export type LayoutItem = z.infer<typeof layoutItemSchema>;
export type CoolerModel = z.infer<typeof modelSchema>;
export type SpecRow = z.infer<typeof specRowSchema>;
export type SiteContent = z.infer<typeof siteContentSchema>;
export type EnquiryStatus = z.infer<typeof enquiryStatusSchema>;
export type EnquiryRecord = z.infer<typeof enquirySchema>;
