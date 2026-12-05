import { getTranslations } from "next-intl/server";
import { CALENDLY_URL } from "@/lib/constants";
import ClientMarquee from "./ClientMarquee";
import styles from "./Hero.module.css";

const flow = ["sources", "ai", "review"] as const;

export default async function Hero() {
  const t = await getTranslations("Hero");

  return (
    <>
      <section className={styles.hero} aria-labelledby="field-title">
        <div className={`studio-wrap ${styles.inner}`}>
          <div className={styles.copy}>
            <h1 id="field-title">{t.rich("title", { em: (word) => <em>{word}</em> })}</h1>
            <p className={styles.intro}>{t("subtitle")}</p>
            <div className={styles.actions}>
              <a className={styles.contact} href={CALENDLY_URL}>{t("cta")} <span aria-hidden="true">↗</span></a>
              <a className={styles.work} href="#industrias">{t("work")} <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <figure className={styles.visual}>
            <figcaption className={styles.caption}>
              <span>{t("motionLabel")}</span>
              <strong>{t("motionTitle")}</strong>
            </figcaption>
            <ol className={styles.flow} role="list">
              {flow.map((step) => (
                <li className={styles.step} data-step={step} key={step}>
                  <span className={styles.glyph} aria-hidden="true" />
                  <div className={styles.node}>
                    <strong>{t(`motion.${step}.title`)}</strong>
                    <span>{t(`motion.${step}.description`)}</span>
                  </div>
                </li>
              ))}
            </ol>
          </figure>
        </div>
      </section>
      <ClientMarquee />
    </>
  );
}
