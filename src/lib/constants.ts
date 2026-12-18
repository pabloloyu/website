export const SITE_URL = "https://www.nocoda.ai";
export const SITE_NAME = "NoCoda";
export const CALENDLY_URL = "https://calendly.com/hola-nocoda/30min";
export const WHATSAPP_URL = "https://wa.me/5491133501462";
export const LEARN_URL = "https://learn.nocoda.ai";
export const TV_URL = "https://nocoda.tv";
export const DATA_CENTERS_PATH = "/datacenters";
export const INDUSTRIES_PATH = "/industrias";

export const SOCIAL_LINKS = {
  linkedin: "https://linkedin.com/company/nocoda",
  youtube: "https://youtube.com/@nocoda",
} as const;

export const NAV_SECTIONS = [
  { id: "empresas", labelKey: "companies" },
  { id: "servicios", labelKey: "services" },
  { id: "industrias", labelKey: "industries" },
  { id: "clientes", labelKey: "clients" },
  { id: "como-trabajamos", labelKey: "howWeWork" },
] as const;

export const COMPANIES = {
  lumis: { name: "Lumis", url: "https://lumis.live/", logo: "/brand/lumis.svg" },
  uopi: { name: "Uopi", url: "https://uopi.ai/", logo: "/brand/uopi.webp" },
} as const;

export type Company = keyof typeof COMPANIES;
