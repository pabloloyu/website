"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useRef, useState, type ReactNode, type MouseEvent } from "react";
import { COMPANIES, type Company } from "@/lib/constants";
import { companyCopy } from "./companyCopy";
import styles from "./DemoLink.module.css";

function Loading() {
  return <div className={styles.loading} aria-busy="true" />;
}

const LumisDemo = dynamic(() => import("./LumisDemo"), { loading: Loading });
const UopiDemo = dynamic(() => import("./UopiDemo"), { loading: Loading });

type Props = { children: ReactNode; className: string; company: Company; es: boolean };

export default function DemoLink({ children, className, company, es }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Company | null>(null);
  const key = active ?? company;
  const other = key === "lumis" ? "uopi" : "lumis";
  const brand = COMPANIES[key];
  const { title, overview } = companyCopy[key][es ? "es" : "en"];

  function open(event: MouseEvent<HTMLAnchorElement>) {
    const panel = dialog.current;
    if (!panel?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    setActive(company);
    panel.showModal();
    panel.scrollTop = 0;
  }

  return (
    <>
      <a href={COMPANIES[company].url} data-company={company} className={className}
        onClick={open} aria-haspopup="dialog">{children}</a>
      <dialog ref={dialog} className={styles.panel} data-company={key}
        aria-label={`${brand.name} · ${title}`}
        onClose={() => setActive(null)}
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
        <div className={styles.shell}>
          <div className={styles.top}>
            <span>{es ? "Empresas de NoCoda" : "NoCoda companies"}</span>
            <button className={styles.close} type="button" aria-label={es ? "Cerrar demo" : "Close demo"}
              onClick={() => dialog.current?.close()}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M5 5l14 14M19 5 5 19" />
              </svg>
            </button>
          </div>
          {active && (
            <div className={styles.content}>
              <div className={styles.intro} aria-live="polite" aria-atomic="true">
                <Image src={brand.logo} alt={brand.name} width={140} height={40} unoptimized />
                <h2>{title}</h2>
                <p>{overview}</p>
              </div>
              <div className={styles.example}>
                {active === "lumis" ? <LumisDemo es={es} /> : <UopiDemo es={es} />}
              </div>
              <div className={styles.actions}>
                <a href={brand.url} hrefLang="es" target="_blank" rel="noopener">
                  {es ? "Ir a" : "Visit"} {brand.name} <span aria-hidden="true">↗</span>
                </a>
                <button onClick={() => {
                  setActive(other);
                  if (dialog.current) dialog.current.scrollTop = 0;
                }}>
                  {es ? "Probar" : "Try"} {COMPANIES[other].name} <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
