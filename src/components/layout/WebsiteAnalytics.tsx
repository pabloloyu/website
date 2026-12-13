"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  classifyContactTarget, classifyDevice, classifyTrafficSource, isAnalyticsPath, isTrafficSource, isUuid, readVisitorId,
  type ContactTarget, type TrafficSource, type WebsiteEvent,
} from "@/lib/website-analytics";

type VisitSession = { id: string; source: TrafficSource; lastSeenAt: number };
const sessionKey = "nocoda.website.session.v1";
const sessionTimeout = 30 * 60_000;
let activeSession: VisitSession | undefined;

function privacyRequested() {
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const legacy = window as Window & { doNotTrack?: string };
  return browser.globalPrivacyControl === true
    || [browser.doNotTrack, browser.msDoNotTrack, legacy.doNotTrack].some((value) => value === "1" || value === "yes");
}

function readSession(): VisitSession {
  const now = Date.now();
  if (!activeSession) {
    try {
      const stored = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null");
      if (isUuid(stored?.id) && isTrafficSource(stored?.source) && Number.isFinite(stored?.lastSeenAt)) {
        activeSession = { id: stored.id, source: stored.source, lastSeenAt: stored.lastSeenAt };
      }
    } catch {
      // A private or restricted tab can still keep its visit in memory.
    }
  }

  if (!activeSession || activeSession.lastSeenAt > now || now - activeSession.lastSeenAt >= sessionTimeout) {
    activeSession = {
      id: crypto.randomUUID(),
      source: classifyTrafficSource(new URLSearchParams(location.search), document.referrer, location.hostname),
      lastSeenAt: now,
    };
  }
  activeSession.lastSeenAt = now;
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify(activeSession));
  } catch {
    // The in-memory session is enough for client-side navigation.
  }
  return activeSession;
}

function report(path: string, action: { kind: "pageview" } | { kind: "contact_click"; target: ContactTarget }) {
  const before = activeSession?.id;
  const session = readSession();
  // A click can start a new visit in a tab left open: without its pageview,
  // contacts would outnumber visits.
  if (action.kind !== "pageview" && session.id !== before) report(path, { kind: "pageview" });
  const event: WebsiteEvent = {
    id: crypto.randomUUID(),
    sessionId: session.id,
    path,
    source: session.source,
    device: classifyDevice(navigator.userAgent, navigator.maxTouchPoints),
    ...(action.kind === "pageview" ? { ...action, visitorId: readVisitorId() } : action),
  };

  void fetch("/api/analytics", {
    method: "POST",
    mode: "same-origin",
    credentials: "omit",
    // Con "no-referrer" Safari manda Origin: null y /api/analytics rechaza el evento.
    referrerPolicy: "strict-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
    keepalive: true,
  }).catch(() => {});
}

export default function WebsiteAnalytics() {
  const pathname = usePathname();
  const lastPage = useRef<string | null>(null);

  useEffect(() => {
    const path = location.pathname;
    if (lastPage.current === path || privacyRequested() || !window.crypto?.randomUUID) return;

    lastPage.current = path;
    if (isAnalyticsPath(path)) report(path, { kind: "pageview" });
  }, [pathname]);

  useEffect(() => {
    function onLinkClick(event: MouseEvent) {
      if (!event.isTrusted || event.defaultPrevented || event.button !== (event.type === "auxclick" ? 1 : 0)
        || privacyRequested() || !window.crypto?.randomUUID) return;

      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement) || !isAnalyticsPath(location.pathname)) return;

      let destination: URL;
      try {
        destination = new URL(anchor.href);
      } catch {
        return;
      }

      const target = classifyContactTarget(destination);
      if (target) report(location.pathname, { kind: "contact_click", target });
    }

    document.addEventListener("click", onLinkClick);
    document.addEventListener("auxclick", onLinkClick);
    return () => {
      document.removeEventListener("click", onLinkClick);
      document.removeEventListener("auxclick", onLinkClick);
    };
  }, []);

  return null;
}
