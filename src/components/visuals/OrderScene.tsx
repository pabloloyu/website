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

type Scene = (typeof orderScenes)[number];

type Props = {
  scene: Scene;
  labels: readonly string[];
  copy: OrderDiagramCopy;
};

const orderId = "O-0247";
const orderFile = `${orderId}.pdf`;

function OrderFields({ copy }: { copy: OrderDiagramCopy }) {
  return (
    <dl className={styles.fields}>
      <div><dt>SKU</dt><dd>KIT-24</dd></div>
      <div><dt>{copy.units}</dt><dd>12</dd></div>
      <div><dt>{copy.customer}</dt><dd>C-018</dd></div>
    </dl>
  );
}

function OrderDocument({ copy }: { copy: OrderDiagramCopy }) {
  return (
    <div className={styles.document}>
      <div className={styles.documentTop}>
        <span>{copy.order}</span>
        <span>PDF</span>
      </div>
      <strong>{orderId}</strong>
      <OrderFields copy={copy} />
    </div>
  );
}

export default function OrderScene({ scene, labels, copy }: Props) {
  return (
    <div className={styles.surface} data-order-scene={scene} data-order-id={orderId} aria-hidden="true">
      {scene === "inbox" && (
        <div className={styles.intake}>
          <div className={styles.mail}>
            <span className={styles.glyph} data-icon="mail" />
            <span>{labels[0]}</span>
            <strong>{orderFile}</strong>
          </div>
          <div className={styles.transfer}><i className={styles.packet} /></div>
          <div className={styles.incoming}><OrderDocument copy={copy} /></div>
        </div>
      )}

      {scene === "design" && (
        <div className={styles.extract}>
          <div className={styles.scanSource}>
            <OrderDocument copy={copy} />
            <i className={styles.scan} />
          </div>
          <div className={styles.extractLink} />
          <div className={styles.fieldPanel}>
            <span className={styles.topic}>{labels[1]}</span>
            <OrderFields copy={copy} />
            <span className={styles.review}>{labels[2]}</span>
          </div>
        </div>
      )}

      {scene === "systems" && (
        <div className={styles.route}>
          <div className={styles.routeSource} data-source="inbox">
            <span className={styles.glyph} data-icon="mail" />
            <span>{labels[0]}</span>
            <strong>{orderFile}</strong>
          </div>
          <div className={styles.routeSource} data-source="catalog">
            <span className={styles.glyph} data-icon="catalog" />
            <span>{labels[1]}</span>
            <strong>KIT-24</strong>
          </div>
          <div className={styles.merge}><i /><i className={styles.mergePulse} /></div>
          <div className={styles.target}>
            <span>{labels[2]}</span>
            <strong>{orderId}</strong>
            <span className={styles.targetState}>{copy.approved}</span>
          </div>
        </div>
      )}

      {scene === "production" && (
        <div className={styles.ledger}>
          <div className={styles.record}>
            <div>
              <span className={styles.topic}>{copy.order}</span>
              <strong>{orderId}</strong>
            </div>
            <span className={styles.recordState}><i className={styles.complete} />{copy.recorded}</span>
          </div>
          <OrderFields copy={copy} />
          <div className={styles.provenance}>
            <span className={styles.topic}>{labels[2]}</span>
            <ol>
              <li>{copy.original}</li>
              <li>{copy.approved}</li>
              <li>ERP</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
