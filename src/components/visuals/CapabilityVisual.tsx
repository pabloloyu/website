import styles from "./CapabilityVisual.module.css";

const labels = {
  es: {
    operations: "Operaciones",
    task: "Tarea",
    status: "Estado",
    reconcile: "Conciliar cobros",
    verify: "Revisar derivaciones",
    schedule: "Confirmar entregas",
    completed: "Listo",
    active: "En curso",
    queued: "Pendiente",
    progress: "Avance semanal",
    product: "Catálogo",
    collection: "Buscá por modelo",
    module: "Pieza compatible",
    checkout: "Agregar",
    sources: "Fuentes",
    procedure: "Procedimientos",
    teams: "Operaciones",
    billing: "Facturación",
    question: "¿Cómo sigue el alta?",
    answer: "Validá la ficha antes de habilitar el acceso.",
    citation: "Manual de operaciones",
    connector: "Conectores",
    warehouse: "Datos",
    telemetry: "Flujo de eventos",
  },
  en: {
    operations: "Operations",
    task: "Task",
    status: "Status",
    reconcile: "Reconcile payments",
    verify: "Review referrals",
    schedule: "Confirm deliveries",
    completed: "Done",
    active: "In progress",
    queued: "Queued",
    progress: "Weekly progress",
    product: "Catalog",
    collection: "Find by model",
    module: "Compatible part",
    checkout: "Add to cart",
    sources: "Sources",
    procedure: "Procedures",
    teams: "Operations",
    billing: "Billing",
    question: "What’s next in onboarding?",
    answer: "Review the record before granting access.",
    citation: "Operations manual",
    connector: "Connectors",
    warehouse: "Data",
    telemetry: "Event flow",
  },
} as const;

type Labels = (typeof labels)[keyof typeof labels];
type Kind = "operations" | "products" | "ai" | "infrastructure";

function Operations({ text }: { text: Labels }) {
  return (
    <div className={styles.operationsScene}>
      <div className={styles.console}>
        <div className={styles.consoleHeader}>
          <span className={styles.consoleSymbol} />
          <strong>{text.operations}</strong>
          <span className={styles.consoleLive} />
        </div>
        <div className={styles.consoleMain}>
          <div className={styles.iconRail}><i /><i /><i /></div>
          <div className={styles.taskList}>
            <div className={styles.taskHead}><span>{text.task}</span><span>{text.status}</span></div>
            <div className={styles.task}>
              <span className={styles.taskName}>{text.reconcile}</span>
              <span className={styles.taskStatus} data-state="done">{text.completed}</span>
            </div>
            <div className={styles.task} data-active="true">
              <span className={styles.taskName}>{text.verify}</span>
              <span className={styles.taskStatus} data-state="active">{text.active}</span>
            </div>
            <div className={styles.task}>
              <span className={styles.taskName}>{text.schedule}</span>
              <span className={styles.taskStatus}>{text.queued}</span>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.progress}>
        <span>{text.progress}</span><b>68%</b>
        <div className={styles.progressTrack}><i /></div>
      </div>
    </div>
  );
}

function Products({ text }: { text: Labels }) {
  return (
    <div className={styles.productScene}>
      <div className={styles.store}>
        <div className={styles.storeNav}><i /><strong>{text.product}</strong><span /></div>
        <div className={styles.storeHero}>
          <span>{text.collection}</span>
          <div className={styles.storeObject}><i /><i /><i /></div>
        </div>
        <div className={styles.swatches}><i /><i /><i /></div>
      </div>
      <div className={styles.productDetail}>
        <div className={styles.detailArt}><i /><i /></div>
        <strong>{text.module}</strong>
        <span className={styles.checkout}>{text.checkout}</span>
      </div>
    </div>
  );
}

function AppliedAI({ text }: { text: Labels }) {
  return (
    <div className={styles.retrieval}>
      <div className={styles.sourcePanel}>
        <strong>{text.sources}</strong>
        <div data-selected="true"><i /><span>{text.procedure}</span></div>
        <div><i /><span>{text.teams}</span></div>
        <div><i /><span>{text.billing}</span></div>
      </div>
      <div className={styles.retrievalLink}><i /></div>
      <div className={styles.answerPanel}>
        <p>{text.question}</p>
        <div className={styles.answer}>
          <i />
          <span>{text.answer}</span>
          <strong>{text.citation}</strong>
        </div>
      </div>
    </div>
  );
}

function Infrastructure({ text }: { text: Labels }) {
  return (
    <div className={styles.infrastructure}>
      <div className={styles.topology}>
        <div className={styles.inputs}><span>ERP</span><span>CRM</span><span>API</span></div>
        <div className={styles.routes}><i /><i /><i /></div>
        <div className={styles.connector}><i /><strong>{text.connector}</strong></div>
        <div className={styles.outlet}><i /></div>
        <div className={styles.warehouse}><i /><strong>{text.warehouse}</strong></div>
      </div>
      <div className={styles.telemetry}>
        <span>{text.telemetry}</span>
        <div className={styles.telemetryBars}><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
        <span className={styles.telemetrySignal} />
      </div>
    </div>
  );
}

export default function CapabilityVisual({ kind, locale }: { kind: Kind; locale: string }) {
  const text = labels[locale === "es" ? "es" : "en"];
  return (
    <div className={styles.stage} data-capability-visual={kind} aria-hidden="true">
      {kind === "operations" && <Operations text={text} />}
      {kind === "products" && <Products text={text} />}
      {kind === "ai" && <AppliedAI text={text} />}
      {kind === "infrastructure" && <Infrastructure text={text} />}
    </div>
  );
}
