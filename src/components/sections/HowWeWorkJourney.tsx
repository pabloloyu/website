"use client";

import { useEffect, useRef, useState } from "react";
import OrderScene, { orderScenes, type OrderDiagramCopy } from "../visuals/OrderScene";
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
  diagram: OrderDiagramCopy;
  steps: JourneyStep[];
};

const stickyViewport = "(min-width: 940px) and (min-height: 670px)";

export default function HowWeWorkJourney({ caseLabel, caseTitle, diagram, steps }: Props) {
  const journey = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (!window.IntersectionObserver) return;

    const frames = journey.current?.querySelectorAll<HTMLElement>("[data-order-frame]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ intersectionRatio, target }) => {
        if (intersectionRatio < .28) return;
        target.setAttribute("data-entered", "true");
        observer.unobserve(target);
      });
    }, { threshold: .28 });

    frames?.forEach((frame) => observer.observe(frame));
    return () => observer.disconnect();
  }, []);

  const caseHeading = (
    <div className={styles.caseHeading}>
      <span>{caseLabel}</span>
      <strong>{caseTitle}</strong>
    </div>
  );

  return (
    <div className={styles.journey} ref={journey}>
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
        <figure className={styles.stageFrame} data-order-frame>
          {orderScenes.map((scene, index) => (
            <div className={styles.stageScene} data-scene={scene} data-active={index === active} key={scene}>
              <OrderScene scene={scene} copy={diagram} labels={steps[index].visualItems.map(({ label }) => label)} />
            </div>
          ))}
          <figcaption className={styles.frameCaption}>{steps[active].visualTitle}</figcaption>
        </figure>
      </div>

      <ol ref={chapters} className={styles.chapters} role="list">
        {orderScenes.map((scene, index) => {
          const step = steps[index];
          return (
            <li className={styles.chapter} data-active={index === active} key={scene}>
              <figure className={styles.inlineScene} data-scene={scene} data-order-frame>
                <OrderScene scene={scene} copy={diagram} labels={step.visualItems.map(({ label }) => label)} />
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
