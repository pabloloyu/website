"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./HowWeWorkJourney.module.css";

export type JourneyStep = {
  title: string;
  description: string;
  visualTitle: string;
  visualItems: { label: string; value: string }[];
};

type Props = {
  caseLabel: string;
  caseTitle: string;
  steps: JourneyStep[];
};

const sceneKinds = ["inbox", "design", "systems", "production"];
const stickyViewport = "(min-width: 920px) and (min-height: 670px)";

function Scene({ step, index }: { step: JourneyStep; index: number }) {
  return (
    <figure className={styles.scene} data-scene={sceneKinds[index]}>
      <figcaption className={styles.sceneTitle}>{step.visualTitle}</figcaption>
      <dl className={styles.items}>
        {step.visualItems.map(({ label, value }) => (
          <div className={styles.item} key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export default function HowWeWorkJourney({ caseLabel, caseTitle, steps }: Props) {
  const chapters = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const headings = [...(chapters.current?.querySelectorAll("h3") ?? [])];
    const desktop = window.matchMedia(stickyViewport);
    let frame = 0;

    function readChapters() {
      frame = 0;
      const readingLine = window.innerHeight * .60;
      const chapter = headings.findLastIndex((heading) => heading.getBoundingClientRect().top <= readingLine);
      setActive(Math.max(0, chapter));
    }

    function scheduleRead() {
      if (desktop.matches && !frame) frame = window.requestAnimationFrame(readChapters);
    }

    scheduleRead();
    desktop.addEventListener("change", scheduleRead);
    window.addEventListener("scroll", scheduleRead, { passive: true });
    window.addEventListener("resize", scheduleRead);
    return () => {
      window.cancelAnimationFrame(frame);
      desktop.removeEventListener("change", scheduleRead);
      window.removeEventListener("scroll", scheduleRead);
      window.removeEventListener("resize", scheduleRead);
    };
  }, []);

  const caseHeading = (
    <div className={styles.caseHeading}>
      <span>{caseLabel}</span>
      <strong>{caseTitle}</strong>
    </div>
  );

  return (
    <div className={styles.journey}>
      <div className={styles.inlineCase}>{caseHeading}</div>
      <div className={styles.stage} aria-hidden="true" data-active-chapter={active + 1}>
        <div className={styles.stageHeader}>
          {caseHeading}
          <span className={styles.counter}>{active + 1} / {steps.length}</span>
        </div>
        <div className={styles.stageScenes}>
          {steps.map((step, index) => (
            <div className={styles.stageScene} data-active={index === active} key={step.title}>
              <Scene step={step} index={index} />
            </div>
          ))}
        </div>
        <div className={styles.progress}>
          {steps.map((step, index) => (
            <span key={step.title} data-complete={index < active} data-current={index === active} />
          ))}
        </div>
      </div>

      <ol ref={chapters} className={styles.chapters} role="list">
        {steps.map((step, index) => (
          <li className={styles.chapter} data-active={index === active} key={step.title}>
            <div className={styles.story}>
              <span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </div>
            <div className={styles.inlineScene}><Scene step={step} index={index} /></div>
          </li>
        ))}
      </ol>
    </div>
  );
}
