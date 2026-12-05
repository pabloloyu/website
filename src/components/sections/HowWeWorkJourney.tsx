"use client";

import Image from "next/image";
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

const sceneKinds = ["inbox", "design", "systems", "production"] as const;
const stickyViewport = "(min-width: 940px) and (min-height: 670px)";
const imageSizes = "(max-width: 780px) 90vw, (max-width: 939px) 704px, (max-height: 669px) 704px, (max-width: 1504px) 55vw, 760px";

function WorkbenchImage({ scene }: { scene: (typeof sceneKinds)[number] }) {
  return (
    <Image src={`/images/method/${scene}.webp`} alt="" fill sizes={imageSizes}
      loading={scene === "inbox" ? "eager" : "lazy"} className={styles.photo} />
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
          <div className={styles.progress}>
            {steps.map((step, index) => (
              <span key={step.title} data-complete={index < active} data-current={index === active} />
            ))}
          </div>
        </div>
        <figure className={styles.stageFrame}>
          {sceneKinds.map((scene, index) => (
            <div className={styles.stageScene} data-scene={scene} data-active={index === active} key={scene}>
              <WorkbenchImage scene={scene} />
            </div>
          ))}
          <figcaption className={styles.frameCaption}>{steps[active].visualTitle}</figcaption>
        </figure>
      </div>

      <ol ref={chapters} className={styles.chapters} role="list">
        {sceneKinds.map((scene, index) => {
          const step = steps[index];
          return (
            <li className={styles.chapter} data-active={index === active} key={scene}>
              <figure className={styles.inlineScene} data-scene={scene}>
                <WorkbenchImage scene={scene} />
                <figcaption className={styles.frameCaption}>{step.visualTitle}</figcaption>
              </figure>
              <div className={styles.story}>
                <p className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</p>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
              <dl className={styles.notes}>
                {step.visualItems.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
