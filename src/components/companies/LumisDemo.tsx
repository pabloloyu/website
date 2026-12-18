"use client";

import { useEffect, useRef, useState } from "react";
import { alertTime, boxesAt, clips, type Clip } from "./lumisTracks";
import styles from "./LumisDemo.module.css";

const labels = {
  es: {
    cameras: "Elegí una cámara", healthcare: "Sala de espera", factory: "Envasado",
    recorded: "Video grabado · Datos de ejemplo", people: "personas",
    play: "Reproducir", pause: "Pausar", replay: "Volver a reproducir", seek: "Posición del video",
    error: "Video no disponible", threshold: "Avisar a partir de", duration: "durante 2 segundos",
    decrease: "Bajar el límite", increase: "Subir el límite",
    triggered: "Aviso", idle: "Sin aviso", waiting: "Contando…",
  },
  en: {
    cameras: "Select a camera", healthcare: "Waiting room", factory: "Packing station",
    recorded: "Recorded video · Sample data", people: "people",
    play: "Play", pause: "Pause", replay: "Replay", seek: "Video position",
    error: "Video unavailable", threshold: "Alert at", duration: "for 2 seconds",
    decrease: "Lower the limit", increase: "Raise the limit",
    triggered: "Alert", idle: "No alert", waiting: "Counting…",
  },
};

type Copy = (typeof labels)[keyof typeof labels];
type Camera = keyof typeof clips;

export default function LumisDemo({ es }: { es: boolean }) {
  const [camera, setCamera] = useState<Camera>("factory");
  const [limit, setLimit] = useState(6);
  const t = es ? labels.es : labels.en;

  return (
    <div className={styles.demo}>
      <header className={styles.toolbar}>
        <div role="group" aria-label={t.cameras}>
          {(["factory", "healthcare"] as const).map((id) => (
            <button type="button" key={id} aria-pressed={id === camera} onClick={() => setCamera(id)}>
              {t[id]}
            </button>
          ))}
        </div>
        <small>{t.recorded}</small>
      </header>
      <Recording key={camera} clip={clips[camera]} name={t[camera]} t={t} limit={limit} onLimit={setLimit} />
    </div>
  );
}

function Recording({ clip, name, t, limit, onLimit }: {
  clip: Clip; name: string; t: Copy; limit: number; onLimit: (value: number) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pause = () => media.pause();
    const onVisibility = () => { if (document.hidden) pause(); };
    if (!reduced.matches && !document.hidden) void media.play().catch(() => {});
    reduced.addEventListener("change", pause);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      pause();
      reduced.removeEventListener("change", pause);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Follow the decoded frames, even on a slow connection. The native timeupdate
  // event also covers manual seeking and browsers without a video frame callback.
  useEffect(() => {
    const media = video.current;
    if (!playing || !media?.requestVideoFrameCallback) return;
    let frame = media.requestVideoFrameCallback(refresh);
    function refresh() {
      if (!media || media.paused) return;
      setTime(media.currentTime);
      frame = media.requestVideoFrameCallback(refresh);
    }
    return () => media.cancelVideoFrameCallback(frame);
  }, [playing]);

  const elapsed = Math.min(time, clip.duration);
  const boxes = boxesAt(clip.tracks, elapsed);
  const at = alertTime(clip, limit);
  const triggered = at !== null && elapsed >= at;
  const ended = elapsed >= clip.duration;
  const action = playing ? "pause" : ended ? "replay" : "play";
  const when = at === null ? "" : String(at).replace(".", t === labels.es ? "," : ".");

  function toggle() {
    const media = video.current;
    if (!media) return;
    if (!media.paused) return media.pause();
    if (ended) media.currentTime = 0;
    void media.play().catch(() => {});
  }

  return (
    <>
      <div className={styles.frame}>
        <video ref={video} src={clip.video} poster={clip.poster} muted playsInline preload="metadata"
          aria-label={name}
          onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onEnded={() => { setTime(clip.duration); setPlaying(false); }}
        />
        {boxes.map(({ id, box: [x, y, w, h] }) => (
          <span className={styles.box} key={id} aria-hidden="true"
            style={{ left: x * 100 + "%", top: y * 100 + "%", width: w * 100 + "%", height: h * 100 + "%" }}>
            <b>{id + 1}</b>
          </span>
        ))}
        <div className={styles.count}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8" cy="6" r="3" />
            <path d="M2 17a6 6 0 0 1 12 0m0-14a3 3 0 0 1 0 6m1 3q3 1 3 5" />
          </svg>
          {boxes.length} {t.people}
        </div>
        <div className={styles.transport}>
          {failed ? t.error : (
            <>
              <button type="button" aria-label={t[action]} onClick={toggle}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  {playing ? <path fill="currentColor" d="M5 3h3v14H5zm7 0h3v14h-3z" />
                    : ended ? <path d="M3 3v5h5M3 8a7 7 0 1 1 .5 6" />
                      : <path fill="currentColor" d="m5 3 11 7-11 7Z" />}
                </svg>
              </button>
              <input aria-label={t.seek} type="range" min={0} max={clip.duration} value={elapsed} step={0.01}
                onChange={(event) => {
                  const media = video.current;
                  if (!media) return;
                  media.pause();
                  media.currentTime = event.currentTarget.valueAsNumber;
                  setTime(media.currentTime);
                }}
              />
            </>
          )}
        </div>
      </div>
      <div className={styles.rule}>
        <div className={styles.stepper}>
          <button type="button" aria-label={t.decrease} disabled={limit <= 2} onClick={() => onLimit(limit - 1)}>−</button>
          <span>{limit}</span>
          <button type="button" aria-label={t.increase} disabled={limit >= 8} onClick={() => onLimit(limit + 1)}>+</button>
        </div>
        <div className={styles.criteria}>
          <strong>{t.threshold} {limit} {t.people}</strong>
          <small>{t.duration}</small>
        </div>
        <div className={styles.status} role="status" data-triggered={triggered}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 15c2-3 2-4 2-7a5 5 0 0 1 10 0c0 3 0 4 2 7ZM10 1v2m-2 14q2 3 4 0" />
          </svg>
          {failed ? "—" : triggered ? `${t.triggered} · ${when} s` : boxes.length >= limit ? t.waiting : t.idle}
        </div>
      </div>
    </>
  );
}
