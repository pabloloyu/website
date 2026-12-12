import { parseWebsiteEvent } from "@/lib/website-analytics";

const maxBodyBytes = 1024;
// Same rule as the CRM applies to lumis.live and uopi.ai, so the three sites compare.
const automated = /bot|crawl|spider|headless|lighthouse|NoCodaTesteo/i;

function respond(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}

function ingestUrl(value: string | undefined) {
  if (!value) return;
  try {
    const url = new URL(value);
    const local = process.env.NODE_ENV === "development" && url.protocol === "http:"
      && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
    if ((url.protocol === "https:" || local) && !url.username && !url.password && !url.hash) return url;
  } catch {
    // A malformed integration setting leaves collection unavailable.
  }
}

async function readPayload(request: Request): Promise<{ value: unknown } | { status: number }> {
  if (Number(request.headers.get("content-length")) > maxBodyBytes) return { status: 413 };
  const reader = request.body?.getReader();
  if (!reader) return { status: 400 };

  let bytes = 0;
  let text = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        void reader.cancel().catch(() => {});
        return { status: 413 };
      }
      text += decoder.decode(value, { stream: true });
    }
    return { value: JSON.parse(text + decoder.decode()) };
  } catch {
    return { status: 400 };
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  const url = new URL(request.url);
  const host = request.headers.get("host") ?? url.host;
  const requestOrigin = `${url.protocol}//${host}`;
  if (request.headers.get("origin") !== requestOrigin || (fetchSite && fetchSite !== "same-origin")) {
    return respond(403);
  }
  const doNotTrack = request.headers.get("dnt")?.toLowerCase();
  if (request.headers.get("sec-gpc") === "1" || doNotTrack === "1" || doNotTrack === "yes") return respond(204);
  if (automated.test(request.headers.get("user-agent") ?? "")) return respond(204);
  if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") return respond(415);

  const input = await readPayload(request);
  if ("status" in input) return respond(input.status);
  const event = parseWebsiteEvent(input.value);
  if (!event) return respond(400);

  const destination = ingestUrl(process.env.NOCODA_METRICS_INGEST_URL);
  const secret = process.env.NOCODA_METRICS_SECRET?.trim();
  if (!destination || !secret) return respond(503);

  try {
    const upstream = await fetch(destination, {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify(event),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(3500),
    });
    return respond(upstream.ok ? 204 : 502);
  } catch {
    return respond(502);
  }
}
