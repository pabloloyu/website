// Run with: npx tsx --test scripts/website-analytics.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { WHATSAPP_URL } from "../src/lib/constants";
import { classifyContactTarget, isUuid, parseWebsiteEvent, readVisitorId } from "../src/lib/website-analytics";

const page = {
  kind: "pageview",
  id: crypto.randomUUID(),
  sessionId: crypto.randomUUID(),
  source: "direct",
  device: "desktop",
  path: "/es",
};

test("only the studio WhatsApp link reports a contact, without the phone number", () => {
  assert.match(WHATSAPP_URL, /^https:\/\/wa\.me\/\d+$/);
  const target = classifyContactTarget(new URL(WHATSAPP_URL));
  assert.equal(target, "whatsapp");
  assert.equal(classifyContactTarget(new URL("https://wa.me/123")), undefined);
  const click = { ...page, kind: "contact_click", target };
  assert.deepEqual(parseWebsiteEvent(click), click);
});

test("the proxy accepts a visitor UUID only on a page view and preserves older events", () => {
  const visitorId = crypto.randomUUID();
  const click = { ...page, kind: "contact_click", target: "calendly" };
  for (const event of [page, { ...page, visitorId }, click]) {
    assert.deepEqual(parseWebsiteEvent(event), event);
  }
  for (const event of [
    { ...page, visitorId: "invalid" }, { ...page, visitorId: null },
    { ...page, extra: visitorId }, { ...page, visitorId, extra: true }, { ...click, visitorId },
  ]) {
    assert.equal(parseWebsiteEvent(event), undefined);
  }
});

test("the visitor survives new sessions and expires after 30 days of inactivity", (context) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  context.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  });
  let value: string | null = null;
  const storage = {
    getItem: () => value,
    setItem: (_key: string, next: string) => { value = next; },
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
  const day = 86_400_000;
  const first = readVisitorId(0);
  assert.ok(isUuid(first));
  assert.equal(readVisitorId(20 * day), first);
  assert.equal(readVisitorId(40 * day), first);
  const afterTimeout = readVisitorId(70 * day);
  assert.ok(isUuid(afterTimeout));
  assert.notEqual(afterTimeout, first);
  assert.notEqual(readVisitorId(69 * day), afterTimeout);
  value = "broken";
  assert.ok(isUuid(readVisitorId(70 * day)));

  storage.setItem = () => { throw new Error("quota"); };
  assert.equal(readVisitorId(), undefined);
  Object.defineProperty(globalThis, "localStorage", { get() { throw new Error("blocked"); } });
  assert.equal(readVisitorId(), undefined);
});
