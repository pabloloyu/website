"use client";

import { useEffect, useRef, useState } from "react";
import OrderScene, { orderScenes, type OrderDiagramCopy } from "../visuals/OrderScene";
import { createOrderTrajectory } from "../visuals/orderTrajectory";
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
  const flow = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const headings = [...(chapters.current?.querySelectorAll("h3") ?? [])];
    const desktop = window.matchMedia(stickyViewport);
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const canvas = flow.current;
    const paint = canvas && createOrderTrajectory(canvas);
    let visible = !window.IntersectionObserver;
    let frame = 0;

    function readChapters() {
      frame = 0;
      const readingLine = window.innerHeight * .60;
      const tops = headings.map((heading) => heading.getBoundingClientRect().top);
      const chapter = Math.max(0, tops.findLastIndex((top) => top <= readingLine));
      setActive(chapter);

      if (paint && motion.matches) {
        const next = tops[chapter + 1];
        const fraction = next === undefined ? 0 : (readingLine - tops[chapter]) / (next - tops[chapter]);
        paint(chapter + Math.min(Math.max(fraction, 0), 1));
      }
    }

    function scheduleRead() {
      if (visible && desktop.matches && !frame) frame = window.requestAnimationFrame(readChapters);
    }

    const observer = canvas && window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      scheduleRead();
    });
    if (observer && canvas) observer.observe(canvas);

    scheduleRead();
    desktop.addEventListener("change", scheduleRead);
    motion.addEventListener("change", scheduleRead);
    window.addEventListener("scroll", scheduleRead, { passive: true });
    window.addEventListener("resize", scheduleRead);
    return () => {
      window.cancelAnimationFrame(frame);
      if (observer) observer.disconnect();
      desktop.removeEventListener("change", scheduleRead);
      motion.removeEventListener("change", scheduleRead);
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
          <OrderScene index={active} copy={diagram} title={steps[active].visualTitle}
            labels={steps[active].visualItems.map(({ label }) => label)} canvas={flow} />
        </figure>
      </div>

      <ol ref={chapters} className={styles.chapters} role="list">
        {orderScenes.map((scene, index) => {
          const step = steps[index];
          return (
            <li className={styles.chapter} data-active={index === active} key={scene}>
              <figure className={styles.inlineScene} data-scene={scene} data-order-frame>
                <OrderScene index={index} copy={diagram} title={step.visualTitle}
                  labels={step.visualItems.map(({ label }) => label)} />
                <figcaption className={styles.inlineCaption}>{step.visualTitle}</figcaption>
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
