import { getTranslations } from "next-intl/server";
import HowWeWorkJourney, { type JourneyStep } from "./HowWeWorkJourney";

export default async function HowWeWork() {
  const t = await getTranslations("HowWeWork");
  const steps: JourneyStep[] = t.raw("steps");

  return (
    <section id="como-trabajamos" className="field-method" aria-labelledby="method-title">
      <div className="studio-wrap">
        <p className="studio-eyebrow"><span className="signal-line" aria-hidden="true" />{t("label")}</p>
        <div className="field-method__heading">
          <h2 id="method-title">{t("title")} <em>{t("accent")}</em></h2>
          <p>{t("intro")}</p>
        </div>
        <HowWeWorkJourney caseLabel={t("caseLabel")} caseTitle={t("caseTitle")} steps={steps} />
      </div>
    </section>
  );
}
