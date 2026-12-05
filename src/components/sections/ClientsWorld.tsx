"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type Ref } from "react";
import { useTranslations } from "next-intl";
import { CLIENTS, COUNTRY_ORDER, type Client, type CountryCode } from "@/lib/clients";
import { CITY_POINTS, MAP_VIEWBOX, type CityKey } from "@/lib/world-map";
import styles from "./ClientsWorld.module.css";

type Filter = "all" | CountryCode;

const INITIAL_CARDS = 6;
const [mapX, mapY, mapWidth, mapHeight] = MAP_VIEWBOX.split(" ").map(Number);

function position(city: CityKey) {
  const [x, y] = CITY_POINTS[city];
  return { left: `${(x - mapX) / mapWidth * 100}%`, top: `${(y - mapY) / mapHeight * 100}%` };
}

const countries = COUNTRY_ORDER.map((code) => {
  const clients = CLIENTS.filter((client) => client.country === code);
  const cities = [...new Set(clients.map((client) => client.city))];
  return { code, clients, cities };
});

function ClientMark({ client }: { client: Client }) {
  return (
    <span className={styles.brandTile} data-dark={client.darkTile || undefined}>
      <Image loading="eager" src={client.logo} alt="" width={260} height={84} unoptimized className={styles.brand} />
    </span>
  );
}

function ClientCardFace({ client, summary, summaryId }: { client: Client; summary: string; summaryId?: string }) {
  return (
    <>
      <ClientMark client={client} />
      <span className={styles.cardFooter}>
        <span>
          <strong>{client.mark}</strong>
          <small id={summaryId}>{summary}</small>
        </span>
        <i aria-hidden="true">+</i>
      </span>
    </>
  );
}

function ClientCard({ client, triggerRef }: { client: Client; triggerRef?: Ref<HTMLButtonElement> }) {
  const t = useTranslations("Clients");
  const dialog = useRef<HTMLDialogElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const opening = useRef<(() => void) | null>(null);
  const id = `client-case-${client.key}`;
  const country = t(`countries.${client.country}`);
  const subject = t(`cards.${client.key}.subject`);
  const summary = `${subject} · ${country}`;

  useEffect(() => () => opening.current?.(), []);

  function openCase(event: MouseEvent<HTMLButtonElement>) {
    const popup = dialog.current;
    const cardFace = front.current;
    const caseFace = detail.current;
    if (!popup || popup.open) return;

    opening.current?.();
    const source = event.currentTarget;
    const start = source.getBoundingClientRect();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    opener.current = source;
    popup.showModal();

    if (motion.matches || !cardFace || !caseFace || !caseFace.animate || !start.width || !start.height) return;

    const end = caseFace.getBoundingClientRect();
    if (!end.width || !end.height) return;

    const x = start.left + start.width / 2 - end.left - end.width / 2;
    const y = start.top + start.height / 2 - end.top - end.height / 2;
    const middleX = x * .28;
    const middleY = y * .28;
    const middleWidth = start.width * .32 + end.width * .68;
    const middleHeight = start.height * .32 + end.height * .68;
    const transform = (dx: number, dy: number, width: number, height: number, angle: number) =>
      `translate(${dx}px, ${dy}px) perspective(1050px) scale(${width}, ${height}) rotateY(${angle}deg)`;
    const showFront = (dx: number, dy: number, width: number, height: number, angle: number) =>
      `translate(-50%, -50%) ${transform(dx, dy, width, height, angle)}`;
    const timing: KeyframeAnimationOptions = { duration: 590, fill: "both" };
    const ease = "cubic-bezier(.28,.76,.26,1)";

    cardFace.style.width = `${start.width}px`;
    cardFace.style.height = `${start.height}px`;
    popup.dataset.caseOpening = "true";
    source.dataset.flipSource = "true";

    const frontMotion = cardFace.animate([
      { transform: showFront(x, y, 1, 1, 0), opacity: 1, offset: 0, easing: ease },
      { transform: showFront(middleX, middleY, middleWidth / start.width, middleHeight / start.height, 90), opacity: 1, offset: .5 },
      { transform: showFront(middleX, middleY, 1, 1, 90), opacity: 0, offset: .51 },
      { opacity: 0, offset: 1 },
    ], timing);
    const caseMotion = caseFace.animate([
      { transform: transform(x, y, start.width / end.width, start.height / end.height, -180), opacity: 0, offset: 0 },
      { transform: transform(middleX, middleY, middleWidth / end.width, middleHeight / end.height, -90), opacity: 0, offset: .5 },
      { transform: transform(middleX, middleY, middleWidth / end.width, middleHeight / end.height, -88), opacity: 1, offset: .51, easing: ease },
      { transform: transform(0, 0, 1, 1, 0), opacity: 1, offset: 1 },
    ], timing);

    const viewport = window.visualViewport;
    const settle = () => {
      if (opening.current !== settle) return;
      opening.current = null;
      delete source.dataset.flipSource;
      delete popup.dataset.caseOpening;
      frontMotion.cancel();
      caseMotion.cancel();
      window.removeEventListener("resize", settle);
      viewport?.removeEventListener("resize", settle);
      viewport?.removeEventListener("scroll", settle);
      motion.removeEventListener("change", settle);
    };

    opening.current = settle;
    window.addEventListener("resize", settle);
    viewport?.addEventListener("resize", settle);
    viewport?.addEventListener("scroll", settle);
    motion.addEventListener("change", settle);
    void caseMotion.finished.then(settle, settle);
  }

  return (
    <>
      <button
        className={styles.card}
        type="button"
        ref={triggerRef}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-label={t("openCase", { name: client.mark })}
        aria-describedby={`${id}-summary`}
        onClick={openCase}
      >
        <ClientCardFace client={client} summary={summary} summaryId={`${id}-summary`} />
      </button>
      <dialog
        ref={dialog}
        id={id}
        className={styles.dialog}
        aria-labelledby={`${id}-name ${id}-heading`}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onCancel={() => opening.current?.()}
        onKeyDown={(event) => { if (event.key === "Tab") opening.current?.(); }}
        onClose={() => {
          if (dialog.current?.open) return;
          opening.current?.();
          opener.current?.focus({ preventScroll: true });
          opener.current = null;
        }}
      >
        <div ref={front} className={`${styles.card} ${styles.flipFront}`} aria-hidden="true" inert>
          <ClientCardFace client={client} summary={summary} />
        </div>
        <article ref={detail} className={styles.case}>
          <div className={styles.caseBar}>
            <span>{country} · {t(`cards.${client.key}.sector`)}</span>
            <button type="button" onClick={() => dialog.current?.close()} aria-label={t("closeCase")}>×</button>
          </div>
          <ClientMark client={client} />
          <div className={styles.caseBody}>
            <p id={`${id}-name`} className={styles.caseName}>{client.mark}</p>
            <h3 id={`${id}-heading`}>{subject}</h3>
            <p>{t(`cards.${client.key}.did`)}</p>
            <p className={styles.context}>{t(`cards.${client.key}.what`)}</p>
            <a href={client.url} target="_blank" rel="noopener noreferrer">
              {new URL(client.url).hostname.replace(/^www\./, "")} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      </dialog>
    </>
  );
}

export default function ClientsWorld() {
  const t = useTranslations("Clients");
  const [filter, setFilter] = useState<Filter>("all");
  const [hovered, setHovered] = useState<CountryCode | null>(null);
  const [focused, setFocused] = useState<CountryCode | null>(null);
  const [showAll, setShowAll] = useState(false);
  const nextCard = useRef<HTMLButtonElement>(null);

  const filtered = countries.find((country) => country.code === filter)?.clients ?? CLIENTS;
  const active = focused ?? hovered ?? filter;
  const readout = countries.find((country) => country.code === active);

  function selectCountry(next: Filter) {
    setFilter(next);
    setShowAll(false);
    setHovered(null);
    setFocused(null);
  }

  return (
    <section id="clientes" className={styles.section} aria-labelledby="clients-heading">
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}>{t("label")}</p>
            <h2 id="clients-heading">{t("title")}</h2>
          </div>
          <p className={styles.lede}>{t("subtitle")}</p>
        </header>

        <figure className={styles.atlas}>
          <div className={styles.atlasHeader}>
            <p><b>{CLIENTS.length}</b> {t("teams")}</p>
            <p><b>{countries.length}</b> {t("countriesLabel")}</p>
          </div>
          <div className={styles.map} role="group" aria-label={t("mapAlt")}>
            {countries.map(({ code, clients, cities }) => (
              <div key={code}>
                {cities.slice(1).map((city) => (
                  <i key={city} className={styles.city} style={position(city)} aria-hidden="true" data-dim={active !== "all" && active !== code} />
                ))}
                <button
                  type="button"
                  className={styles.pin}
                  style={position(cities[0])}
                  data-side={code === "mx" || code === "au" ? "left" : "right"}
                  data-dim={active !== "all" && active !== code}
                  data-active={active === code}
                  aria-label={t("marker", { country: t(`countries.${code}`), count: clients.length })}
                  aria-pressed={filter === code}
                  aria-controls="client-list"
                  onPointerEnter={() => setHovered(code)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setFocused(code)}
                  onBlur={() => setFocused(null)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setFocused(null);
                      setHovered(null);
                    }
                  }}
                  onClick={() => selectCountry(code)}
                >
                  <i aria-hidden="true" />
                  <span className={styles.countryLabel} aria-hidden="true">{t(`countries.${code}`)}</span>
                  <span className={styles.countryCode} aria-hidden="true">{code.toUpperCase()}</span>
                </button>
              </div>
            ))}
          </div>
          <figcaption className={styles.caption}>
            <span className={styles.captionHeading}>{readout ? t(`countries.${readout.code}`) : t("mapTitle")}</span>
            <span>{readout ? readout.clients.map((client) => client.mark).join(" · ") : t("mapHint")}</span>
          </figcaption>
        </figure>

        <div className={styles.filters} role="group" aria-label={t("filterAria")}>
          <button type="button" aria-pressed={filter === "all"} aria-controls="client-list" onClick={() => selectCountry("all")}>
            {t("all")} <span>{CLIENTS.length}</span>
          </button>
          {countries.map(({ code, clients }) => (
            <button key={code} type="button" aria-controls="client-list" aria-pressed={filter === code} onClick={() => selectCountry(code)}>
              {t(`countries.${code}`)} <span>{clients.length}</span>
            </button>
          ))}
        </div>

        <p className={styles.srOnly} role="status">{t("resultCount", { count: filtered.length })}</p>
        <ul className={styles.grid} id="client-list">
          {filtered.map((client, index) => (
            <li key={client.key} hidden={!showAll && index >= INITIAL_CARDS}>
              <ClientCard client={client} triggerRef={index === INITIAL_CARDS ? nextCard : undefined} />
            </li>
          ))}
        </ul>
        {filtered.length > INITIAL_CARDS && (
          <button
            type="button"
            className={styles.more}
            aria-expanded={showAll}
            aria-controls="client-list"
            onClick={(event) => {
              setShowAll(!showAll);
              if (!showAll && event.detail === 0) requestAnimationFrame(() => nextCard.current?.focus());
            }}
          >
            {showAll ? t("showFewer") : t("showAll", { count: filtered.length })}
            <span aria-hidden="true">{showAll ? "↑" : "↓"}</span>
          </button>
        )}
      </div>
    </section>
  );
}
