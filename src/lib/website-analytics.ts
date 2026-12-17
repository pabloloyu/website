import { DATA_CENTERS_PATH, INDUSTRIES_PATH, WHATSAPP_URL } from "./constants";
import { industrySlugs } from "./industries";

export const trafficSources = ["direct", "instagram", "youtube", "linkedin", "search", "email", "referral"] as const;
export const deviceKinds = ["desktop", "mobile", "tablet"] as const;
export const contactTargets = ["calendly", "email", "whatsapp"] as const;

export type TrafficSource = (typeof trafficSources)[number];
export type DeviceKind = (typeof deviceKinds)[number];
export type ContactTarget = (typeof contactTargets)[number];

type Visit = { id: string; sessionId: string; path: string; source: TrafficSource; device: DeviceKind };

export type WebsiteEvent = Visit & (
  { kind: "pageview"; visitorId?: string; target?: never } | { kind: "contact_click"; target: ContactTarget }
);

const publicPaths = new Set([
  DATA_CENTERS_PATH,
  ...["es", "en"].flatMap((locale) => [
    `/${locale}`,
    `/${locale}${DATA_CENTERS_PATH}`,
    ...industrySlugs.map((slug) => `/${locale}${INDUSTRIES_PATH}/${slug}`),
  ]),
]);

export const isAnalyticsPath = (value: unknown): value is string => typeof value === "string" && publicPaths.has(value);
export const isUuid = (value: unknown): value is string => typeof value === "string"
  && /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(value);

export function isTrafficSource(value: unknown): value is TrafficSource {
  return trafficSources.some((source) => source === value);
}

const visitorKey = "nocoda.website.visitor.v1";
const visitorTimeout = 30 * 24 * 60 * 60_000;

// Only called for page views after checking the browser's privacy preferences.
export function readVisitorId(now = Date.now()): string | undefined {
  try {
    const raw = localStorage.getItem(visitorKey);
    let stored;
    try {
      stored = raw && JSON.parse(raw);
    } catch {
      // Replace an unreadable entry rather than losing future measurements.
    }
    const age = now - stored?.lastSeenAt;
    const id = isUuid(stored?.id) && Number.isFinite(stored.lastSeenAt) && age >= 0 && age < visitorTimeout
      ? stored.id
      : crypto.randomUUID();
    localStorage.setItem(visitorKey, JSON.stringify({ id, lastSeenAt: now }));
    return id;
  } catch {
    // A blocked or full store must not create a new visitor on every page.
    return undefined;
  }
}

export function parseWebsiteEvent(value: unknown): WebsiteEvent | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;

  const { id, sessionId, visitorId, path, source, device, kind, target } = value as Record<string, unknown>;
  const fieldCount = Object.keys(value).length;
  if (!isUuid(id) || !isUuid(sessionId) || !isAnalyticsPath(path) || !isTrafficSource(source)) return;
  const recordedDevice = deviceKinds.find((item) => item === device);
  if (!recordedDevice) return;

  const visit = { id, sessionId, path, source, device: recordedDevice };
  if (kind === "pageview" && target === undefined) {
    if (fieldCount === 6) return { ...visit, kind };
    if (fieldCount === 7 && isUuid(visitorId)) return { ...visit, kind, visitorId };
  }

  const recordedTarget = contactTargets.find((item) => item === target);
  if (kind === "contact_click" && fieldCount === 7 && recordedTarget) return { ...visit, kind, target: recordedTarget };
}

const campaignSources = new Map<string, TrafficSource>([
  ["instagram", "instagram"], ["ig", "instagram"],
  ["youtube", "youtube"], ["yt", "youtube"],
  ["linkedin", "linkedin"],
  ["email", "email"], ["newsletter", "email"],
  ["google", "search"], ["bing", "search"], ["search", "search"],
  ["direct", "direct"], ["referral", "referral"],
]);

const isHost = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

export function classifyTrafficSource(params: URLSearchParams, referrer: string, currentHost: string): TrafficSource {
  const campaign = campaignSources.get(params.get("utm_source")?.trim().toLowerCase() ?? "");
  if (campaign) return campaign;
  const medium = params.get("utm_medium")?.trim().toLowerCase();
  if (medium === "email" || medium === "newsletter") return "email";
  if (medium === "organic" || medium === "cpc" || medium === "paidsearch") return "search";

  if (!referrer) return "direct";
  let host: string;
  try {
    host = new URL(referrer).hostname;
  } catch {
    return "direct";
  }

  if (!host || host === currentHost || host === "nocoda.ai" || host === "www.nocoda.ai") return "direct";
  if (isHost(host, "instagram.com")) return "instagram";
  if (isHost(host, "youtube.com") || isHost(host, "youtu.be")) return "youtube";
  if (isHost(host, "linkedin.com") || isHost(host, "lnkd.in")) return "linkedin";
  if (/^google\.(?:[a-z]{2,3}|com\.[a-z]{2}|co\.[a-z]{2})$/.test(host.replace(/^www\./, ""))
    || ["bing.com", "duckduckgo.com", "search.yahoo.com", "ecosia.org", "search.brave.com"].some((domain) => isHost(host, domain))) return "search";
  return "referral";
}

export function classifyDevice(userAgent: string, touchPoints: number): DeviceKind {
  if (/iPad|Tablet|Kindle|Silk/i.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)
    || (/Android/i.test(userAgent) && !/Mobi/i.test(userAgent))) return "tablet";
  return /Mobi|iPhone|Android|Windows Phone/i.test(userAgent) ? "mobile" : "desktop";
}

export function classifyContactTarget(url: URL): ContactTarget | undefined {
  if (url.href === WHATSAPP_URL) return "whatsapp";
  if (url.protocol === "https:" && url.hostname === "calendly.com") return "calendly";
  if (url.protocol === "mailto:" && url.pathname.toLowerCase() === "hola@nocoda.ai") return "email";
}
