"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import SignalArtwork from "@/components/visuals/SignalArtwork";
import styles from "./Services.module.css";

type ProjectExample = { anchor?: string; context: string; work: string };

export type ServiceChapter = {
  id: string;
  title: string;
  description: string;
  examples: ProjectExample[];
};

const selectionEvent = "nocoda:services-chapter";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener(selectionEvent, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(selectionEvent, onChange);
  };
}

function readHash() {
  return window.location.hash.slice(1);
}

function readServerHash() {
  return null;
}

function selectChapter(event: MouseEvent<HTMLAnchorElement>, id: string) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

  event.preventDefault();
  if (readHash() === id) return;

  window.history.pushState(null, "", `#${id}`);
  window.dispatchEvent(new Event(selectionEvent));
}

export default function ServicesExplorer({
  title,
  introduction,
  clientsLabel,
  chapters,
}: {
  title: string;
  introduction: string;
  clientsLabel: string;
  chapters: ServiceChapter[];
}) {
  const hash = useSyncExternalStore<string | null>(subscribeToHash, readHash, readServerHash);
  const activeIndex = Math.max(0, chapters.findIndex(
    (chapter) => chapter.id === hash || chapter.examples.some((example) => example.anchor === hash),
  ));

  return (
    <div className={styles.explorer} data-enhanced={hash !== null || undefined}>
      <header className={styles.intro}>
        <h2 id="services-title">{title}</h2>
        <p>{introduction}</p>
      </header>

      <div className={styles.artwork} aria-hidden="true">
        <SignalArtwork index={activeIndex} />
      </div>

      <nav className={styles.index} aria-labelledby="services-title">
        {chapters.map((chapter, index) => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            data-chapter-link={index}
            aria-current={hash !== null && index === activeIndex ? "location" : undefined}
            onClick={(event) => selectChapter(event, chapter.id)}
          >
            <span>{chapter.title}</span>
            <span className={styles.indexArrow} aria-hidden="true">→</span>
          </a>
        ))}
      </nav>

      <div className={styles.chapters}>
        {chapters.map((chapter, index) => (
          <article
            key={chapter.id}
            id={chapter.id}
            aria-labelledby={`${chapter.id}-title`}
            className={styles.chapter}
            data-active={index === activeIndex || undefined}
          >
            <div className={styles.summary}>
              <h3 id={`${chapter.id}-title`}>{chapter.title}</h3>
              <p>{chapter.description}</p>
            </div>

            <dl className={styles.examples}>
              {chapter.examples.map(({ anchor, context, work }) => (
                <div key={context} id={anchor} data-target={(anchor !== undefined && anchor === hash) || undefined}>
                  <dt>{context}</dt>
                  <dd>{work}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>

      <a className={styles.clients} href="#clientes">
        {clientsLabel} <span aria-hidden="true">↓</span>
      </a>
    </div>
  );
}
