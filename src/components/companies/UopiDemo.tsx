"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./UopiDemo.module.css";

// One sample work item per floor. Coordinates follow the 960 × 1200 model.
const floors = [
  {
    es: ["P2", "Piso 2", "Encofrado de losa"], en: ["L2", "Level 2", "Slab formwork"],
    pin: 406, outline: "114,398 489,262 852,398 848,526 480,504 95,554",
    unit: "m²", done: 90, total: 250, planned: 48, spent: 2_700_000, budget: 7_500_000,
    today: { quantity: 20, cost: 600_000 },
  },
  {
    es: ["P1", "Piso 1", "Mampostería"], en: ["L1", "Level 1", "Masonry"],
    pin: 622, outline: "95,575 480,536 848,560 848,700 468,743 98,710",
    unit: "m²", done: 180, total: 250, planned: 80, spent: 3_600_000, budget: 5_000_000,
    today: { quantity: 20, cost: 400_000 },
  },
  {
    es: ["PB", "Planta baja", "Tendido eléctrico"], en: ["G", "Ground floor", "Electrical wiring"],
    pin: 838, outline: "98,731 468,774 849,720 863,864 490,983 98,875",
    unit: "m", done: 460, total: 500, planned: 96, spent: 2_760_000, budget: 3_000_000,
    today: { quantity: 40, cost: 240_000 },
  },
];

export default function UopiDemo({ es }: { es: boolean }) {
  const [selected, setSelected] = useState(1);
  const [included, setIncluded] = useState(() => floors.map(() => false));
  const lang = es ? "es" : "en";
  const selectLabel = es ? "Elegí una planta" : "Select a floor";
  const money = (amount: number) => `ARS ${amount.toLocaleString(es ? "es-AR" : "en-US")}`;
  const floor = floors[selected];
  const [, name, task] = floor[lang];
  const done = floor.done + (included[selected] ? floor.today.quantity : 0);
  const spent = floor.spent + (included[selected] ? floor.today.cost : 0);
  const progress = Math.round(100 * done / floor.total);

  return (
    <div className={styles.demo}>
      <div className={styles.toolbar}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
          <path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5" />
        </svg>
        {selectLabel}
        <span>{es ? "Datos de ejemplo" : "Sample data"}</span>
      </div>
      <div className={styles.body}>
        <div className={styles.viewport}>
          <div className={styles.model} role="group" aria-label={selectLabel}>
            <Image src="/companies/uopi/maqueta-obra.webp" width={960} height={1200} alt="" loading="eager" unoptimized />
            <svg className={styles.outlines} viewBox="0 0 960 1200" aria-hidden="true">
              {floors.map(({ outline }, i) => (
                <polygon key={outline} points={outline} opacity={selected === i ? 1 : 0} />
              ))}
            </svg>
            {floors.map((item, i) => {
              const [short, level] = item[lang];
              return (
                <button
                  key={item.pin}
                  type="button"
                  className={styles.pin}
                  style={{ top: `${item.pin / 12}%` }}
                  aria-label={`${short} · ${level}`}
                  aria-pressed={selected === i}
                  onClick={() => setSelected(i)}
                >
                  <span>{short}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className={styles.details}>
          <div className={styles.readings} aria-live="polite" aria-atomic="true">
            <p className={styles.floor}><strong>{name}</strong> {task}</p>
            <div className={styles.progress}>
              <p>{es ? "Avance real" : "Actual progress"}</p>
              <div className={styles.percent}>
                <strong>{progress}%</strong>
                <span>{es ? "Plan" : "Planned"} {floor.planned}%</span>
              </div>
              <div className={styles.bar} aria-hidden="true">
                <span style={{ transform: `scaleX(${progress / 100})` }} />
                <i style={{ left: `${floor.planned}%` }} />
              </div>
              <p>{done} {es ? "de" : "of"} {floor.total} {floor.unit}</p>
            </div>
            <div className={styles.cost}>
              <p>{es ? "Costo acumulado" : "Cost to date"}</p>
              <strong>{money(spent)}</strong>
              <p>{es ? "Presupuesto" : "Budget"} {money(floor.budget)}</p>
            </div>
          </div>
          <button
            className={styles.report}
            type="button"
            role="switch"
            aria-checked={included[selected]}
            onClick={() => setIncluded((values) => values.map((value, i) => i === selected ? !value : value))}
          >
            <span>
              <strong>{es ? "Incluir parte de hoy" : "Include today’s report"}</strong>
              +{floor.today.quantity} {floor.unit} · {money(floor.today.cost)}
            </span>
            <i aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
