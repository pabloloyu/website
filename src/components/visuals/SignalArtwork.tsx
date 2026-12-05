"use client";

import { useEffect, useRef } from "react";
import { colorBetween, mix, paintSignal, signals } from "./signalGeometry";
import styles from "./SignalArtwork.module.css";

const transitionMs = 1060;
const cameraSettleMs = 860;
const reduced = "(prefers-reduced-motion: reduce)";

export default function SignalArtwork({ index }: { index: number }) {
  const surface = useRef<HTMLCanvasElement>(null);
  const select = useRef<((index: number) => void) | null>(null);

  useEffect(() => {
    const canvas = surface.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia(reduced);
    let target = signals[0];
    const source = target.mesh.slice();
    const projected = new Float32Array(source.length);
    let sourceLight = target.light;
    let sourceColor = target.color;
    let sourceYaw = target.yaw;
    let sourcePitch = target.pitch;
    let progress = 1;
    let changeTime = -transitionMs;
    let entranceTime: number | null = null;
    let width = 0;
    let height = 0;
    let request = 0;
    let visible = false;

    function draw(time: number) {
      request = 0;
      if (!width || !height || !context) return;

      const timeFraction = Math.min(1, (time - changeTime) / transitionMs);
      progress = motion.matches || !visible ? 1 : 1 - Math.pow(1 - timeFraction, 4);
      const reveal = entranceTime === null || motion.matches ? 0 : Math.pow(Math.max(0, 1 - (time - entranceTime) / cameraSettleMs), 3);
      const glow = reveal + Math.sin(progress * Math.PI) * .37;
      const light = colorBetween(sourceLight, target.light, progress);
      const color = colorBetween(sourceColor, target.color, progress);

      paintSignal(
        context, width, height, source, target.mesh, projected, progress, color, light,
        mix(sourceYaw, target.yaw, progress) - reveal * .26,
        mix(sourcePitch, target.pitch, progress) + reveal * .12,
        glow,
      );

      if (canvas && !canvas.hasAttribute("data-painted")) canvas.setAttribute("data-painted", "true");
      if (visible && (progress < 1 || reveal > 0)) request = window.requestAnimationFrame(draw);
    }

    function redraw() {
      if (request) window.cancelAnimationFrame(request);
      draw(performance.now());
    }

    function resize() {
      if (!canvas || !context) return;
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const resolution = Math.min(window.devicePixelRatio || 1, 1.7);
      canvas.width = Math.round(width * resolution);
      canvas.height = Math.round(height * resolution);
      context.setTransform(resolution, 0, 0, resolution, 0, 0);
      redraw();
    }

    select.current = (nextIndex) => {
      const next = signals[nextIndex];
      if (!next || next === target) return;

      for (let point = 0; point < source.length; point++) {
        source[point] = mix(source[point], target.mesh[point], progress);
      }
      sourceColor = colorBetween(sourceColor, target.color, progress);
      sourceLight = colorBetween(sourceLight, target.light, progress);
      sourceYaw = mix(sourceYaw, target.yaw, progress);
      sourcePitch = mix(sourcePitch, target.pitch, progress);
      target = next;
      changeTime = performance.now();
      redraw();
    };

    const resizing = new ResizeObserver(resize);
    resizing.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .15;
      if (visible && entranceTime === null) entranceTime = performance.now();
      redraw();
    }, { threshold: .15 });
    intersection.observe(canvas);
    motion.addEventListener("change", redraw);
    resize();

    return () => {
      resizing.disconnect();
      intersection.disconnect();
      motion.removeEventListener("change", redraw);
      if (request) window.cancelAnimationFrame(request);
      select.current = null;
    };
  }, []);

  useEffect(() => {
    select.current?.(index);
  }, [index]);

  return <canvas ref={surface} className={styles.signal} data-signal-artwork={index} aria-hidden="true" />;
}
