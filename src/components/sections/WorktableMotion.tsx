"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Hero.module.css";

type Props = {
  children: ReactNode;
  pauseLabel: string;
  playLabel: string;
};

export default function WorktableMotion({ children, pauseLabel, playLabel }: Props) {
  const film = useRef<HTMLVideoElement>(null);
  const manuallyPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [canControl, setCanControl] = useState(false);

  useEffect(() => {
    const video = film.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 700px)");
    let inView = false;

    function synchronize() {
      if (!video) return;
      if (reduced.matches) {
        if (video.hasAttribute("src")) {
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
        setReady(false);
        setCanControl(false);
        return;
      }
      if (!inView || document.hidden) {
        video.pause();
        return;
      }

      const source = mobile.matches ? "/media/worktable/studio-mobile.mp4" : "/media/worktable/studio-wide.mp4";
      if (video.getAttribute("src") !== source) {
        setReady(false);
        setCanControl(false);
        video.src = source;
        video.load();
      }
      if (!manuallyPaused.current && video.paused) {
        // Browsers that restrict autoplay keep the poster and the manual play control.
        void video.play().catch((error: DOMException) => {
          if (error.name === "NotAllowedError" && !reduced.matches) setCanControl(true);
        });
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      synchronize();
    });
    observer.observe(video);
    reduced.addEventListener("change", synchronize);
    mobile.addEventListener("change", synchronize);
    document.addEventListener("visibilitychange", synchronize);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", synchronize);
      mobile.removeEventListener("change", synchronize);
      document.removeEventListener("visibilitychange", synchronize);
      video.pause();
    };
  }, []);

  function togglePlayback() {
    const video = film.current;
    if (!video) return;
    manuallyPaused.current = !video.paused;
    if (manuallyPaused.current) video.pause();
    else void video.play().catch(() => {});
  }

  const label = playing ? pauseLabel : playLabel;
  return (
    <>
      <div className={styles.scene} aria-hidden="true">
        {children}
        <video
          ref={film}
          id="worktable-film"
          className={styles.film}
          data-ready={ready}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onLoadedData={() => {
            setReady(true);
            setCanControl(true);
          }}
          onCanPlay={() => setCanControl(true)}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setReady(false);
            setCanControl(false);
          }}
        />
      </div>
      {canControl && (
        <button className={styles.filmControl} type="button" onClick={togglePlayback}
          aria-label={label} title={label} aria-controls="worktable-film">
          <span data-playing={playing} aria-hidden="true" />
        </button>
      )}
    </>
  );
}
