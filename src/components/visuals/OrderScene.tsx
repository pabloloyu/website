import type { Ref } from "react";
import { orderOutline, orderPoint, orderStops } from "./orderTrajectory";
import styles from "./OrderScene.module.css";

export const orderScenes = ["inbox", "design", "systems", "production"] as const;

export type OrderDiagramCopy = {
  order: string;
  units: string;
  customer: string;
  original: string;
  approved: string;
  recorded: string;
};

type Props = {
  index: number;
  labels: readonly string[];
  title: string;
  copy: OrderDiagramCopy;
  canvas?: Ref<HTMLCanvasElement>;
};

const orderId = "O-0247";
const outline = orderOutline(.04);
const core = orderOutline(.0023);

export default function OrderScene({ index, labels, title, copy, canvas }: Props) {
  const scene = orderScenes[index];
  const [x, y] = orderPoint(orderStops[index]);
  const traceMarker = { left: `${(x * 100).toFixed(3)}%`, top: `${(y * 100).toFixed(3)}%` };

  const readout = [
    { big: `${orderId}.pdf`, line: labels[0] },
    { big: "KIT-24 × 12", line: `${orderId} · ${copy.customer} C-018 · ${labels[2]}` },
    { big: "ERP", line: `${orderId} · ${copy.approved}` },
    { big: orderId, line: `PDF ${copy.original.toLowerCase()} → ${copy.approved} → ERP` },
  ][index];

  return (
    <>
      <div className={styles.field} data-order-trajectory aria-hidden="true">
        <div className={styles.staticFlow} data-order-static>
          <div className={styles.band} style={{ clipPath: outline }} />
          <div className={styles.core} style={{ clipPath: core }} />
          <span className={styles.marker} style={traceMarker} />
        </div>
        {canvas && <canvas ref={canvas} className={styles.canvas} data-order-flow />}
      </div>
      <div className={styles.readout} data-order-scene={scene} data-order-id={orderId} aria-hidden="true" key={scene}>
        <span className={styles.kicker}>{index === 3 ? copy.recorded : title}</span>
        <strong>{readout.big}</strong>
        <p>{readout.line}</p>
      </div>
    </>
  );
}
