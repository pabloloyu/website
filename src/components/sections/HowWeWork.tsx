import { getTranslations } from "next-intl/server";
import HowWeWorkJourney, { type JourneyStep } from "./HowWeWorkJourney";
import styles from "./HowWeWorkJourney.module.css";

export default async function HowWeWork() {
  const t = await getTranslations("HowWeWork");
  const steps: JourneyStep[] = t.raw("steps");

  return (
    <section id="como-trabajamos" className={styles.section} aria-labelledby="method-title">
      <div className="studio-wrap">
        <header className={styles.header}>
          <p className={styles.eyebrow}>{t("label")}</p>
          <h2 id="method-title">{t("title")} <em>{t("accent")}</em></h2>
          <p className={styles.lead}>{t("intro")}</p>
        </header>
        <HowWeWorkJourney
          caseLabel={t("caseLabel")}
          caseTitle={t("caseTitle")}
          diagram={t.raw("diagram")}
          steps={steps}
        />
      </div>
    </section>
  );
}
