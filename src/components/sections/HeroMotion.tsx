"use client";

import { useEffect, useRef } from "react";
import { mountSculpture } from "@/components/visuals/studioSculpture";
import styles from "./Hero.module.css";

export default function HeroMotion() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup: (() => void) | undefined;
    function start() {
      cleanup?.();
      if (surface && !preference.matches) cleanup = mountSculpture(surface);
    }
    start();
    preference.addEventListener("change", start);
    return () => {
      preference.removeEventListener("change", start);
      cleanup?.();
    };
  }, []);
  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.light} />
      <div className={styles.object}>
        <canvas ref={canvas} />
      </div>
    </div>
  );
}
