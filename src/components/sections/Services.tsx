import { getTranslations } from "next-intl/server";
import styles from "./Services.module.css";

const capabilities = [
  { key: "operations", id: "sistemas-operativos" },
  { key: "products", id: "productos-digitales" },
  { key: "ai", id: "ia-aplicada" },
  { key: "infrastructure", id: "datos-e-infraestructura" },
] as const;

type ProjectExample = { anchor?: string; context: string; work: string };
type Capability = (typeof capabilities)[number]["key"];

function CapabilityPreview({ kind, labels }: { kind: Capability; labels: string[] }) {
  return (
    <div className={styles.preview} data-kind={kind} aria-hidden="true">
      {kind === "operations" && (
        <div className={styles.board}>
          {labels.map((label) => (
            <div key={label}>
              <strong>{label}</strong>
              <i /><i />
            </div>
          ))}
        </div>
      )}
      {kind === "products" && (
        <div className={styles.product}>
          <div className={styles.catalog}>
            <strong>{labels[0]}</strong>
            <div><i /><i /><i /></div>
          </div>
          <div className={styles.productDetail}>
            <i />
            <strong>{labels[1]}</strong>
          </div>
        </div>
      )}
      {kind === "ai" && (
        <div className={styles.chat}>
          <p>{labels[0]}</p>
          <div>
            <p>{labels[1]}</p>
            <small>{labels[2]}</small>
          </div>
        </div>
      )}
      {kind === "infrastructure" && (
        <div className={styles.pipeline}>
          <div><span>{labels[0]}</span><span>{labels[1]}</span></div>
          <i />
          <strong>{labels[2]}</strong>
        </div>
      )}
    </div>
  );
}

export default async function Services() {
  const t = await getTranslations("Services");

  return (
    <section id="servicios" aria-labelledby="services-title" className={styles.section}>
      <div id="impacto" className={`studio-wrap ${styles.inner}`}>
        <header className={styles.intro}>
          <h2 id="services-title">{t("title")}</h2>
          <p>{t("intro")}</p>
          <a href="#clientes" className={styles.link}>
            {t("clients")} <span aria-hidden="true">↓</span>
          </a>
        </header>

        <div className={styles.collection}>
          {capabilities.map(({ key, id }) => {
            const examples: ProjectExample[] = t.raw(`${key}.examples`);

            return (
              <article key={key} id={id} aria-labelledby={`${id}-title`} className={styles.capability}>
                <CapabilityPreview kind={key} labels={t.raw(`visuals.${key}`)} />
                <h3 id={`${id}-title`}>{t(`${key}.title`)}</h3>
                <p className={styles.delivery}>{t(`${key}.description`)}</p>
                <dl className={styles.examples}>
                  {examples.map(({ anchor, context, work }) => (
                    <div key={context} id={anchor}>
                      <dt>{context}</dt>
                      <dd>{work}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
