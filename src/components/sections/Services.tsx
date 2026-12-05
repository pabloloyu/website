import Image from "next/image";
import { getTranslations } from "next-intl/server";
import styles from "./Services.module.css";

const capabilities = [
  { key: "operations", id: "sistemas-operativos", layout: "opening" },
  { key: "products", id: "productos-digitales", layout: "study" },
  { key: "ai", id: "ia-aplicada", layout: "study" },
  { key: "infrastructure", id: "datos-e-infraestructura", layout: "closing" },
] as const;

type ProjectExample = { anchor?: string; context: string; work: string };

export default async function Services() {
  const t = await getTranslations("Services");

  return (
    <section id="servicios" aria-labelledby="services-title" className={styles.section}>
      <div id="impacto" className={`studio-wrap ${styles.inner}`}>
        <header className={styles.intro}>
          <h2 id="services-title">{t("title")}</h2>
          <div className={styles.introContent}>
            <p>{t("intro")}</p>
            <a href="#clientes" className={styles.link}>
              {t("clients")} <span aria-hidden="true">↓</span>
            </a>
          </div>
        </header>

        <div className={styles.collection}>
          {capabilities.map(({ key, id, layout }) => {
            const examples: ProjectExample[] = t.raw(`${key}.examples`);
            const sizes = layout === "study"
              ? "(max-width: 680px) 92vw, (max-width: 1504px) 44vw, 40rem"
              : "(max-width: 860px) 92vw, (max-width: 1050px) 44vw, (max-width: 1504px) 54vw, 48rem";

            return (
              <article key={key} id={id} aria-labelledby={`${id}-title`} data-layout={layout} className={styles.capability}>
                <div className={styles.visual}>
                  <Image
                    src={`/images/capabilities/${key}.webp`}
                    alt=""
                    fill
                    sizes={sizes}
                    className={styles.image}
                  />
                </div>
                <div className={styles.details}>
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
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
