import { getLocale, getTranslations } from "next-intl/server";
import { CALENDLY_URL } from "@/lib/constants";
import CompanyShowcase from "@/components/companies/CompanyShowcase";
import ClientMarquee from "./ClientMarquee";
import HeroMotion from "./HeroMotion";
import styles from "./Hero.module.css";

export default async function Hero() {
  const [t, locale] = await Promise.all([getTranslations("Hero"), getLocale()]);
  return (
    <>
      <div className={styles.entry}>
        <section className={`studio-wrap ${styles.hero}`} aria-labelledby="field-title">
          <HeroMotion />
          <div className={styles.copy}>
            <h1 id="field-title">{t.rich("title", { em: (word) => <em>{word}</em> })}</h1>
            <p className={styles.intro}>{t("subtitle")}</p>
            <div className={styles.actions}>
              <a className={styles.contact} href={CALENDLY_URL}>{t("cta")}
                <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M4 16 16 4M4 4h12v12" />
                </svg>
              </a>
              <a className={styles.work} href="#servicios">{t("work")}
                <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M10 2v16M3 11l7 7 7-7" />
                </svg>
              </a>
            </div>
          </div>
        </section>
        <CompanyShowcase es={locale === "es"} />
      </div>
      <ClientMarquee />
    </>
  );
}
