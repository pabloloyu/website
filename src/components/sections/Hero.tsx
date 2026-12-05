import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { CALENDLY_URL } from "@/lib/constants";
import ClientMarquee from "./ClientMarquee";
import styles from "./Hero.module.css";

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
          <div className={styles.visual}>
            <Image
              src="/images/hero/engineering.webp"
              alt=""
              fill
              preload
              sizes="(max-width: 820px) 90vw, (max-width: 1504px) 42vw, 600px"
              className={styles.image}
            />
          </div>
        </div>
      </section>
      <ClientMarquee />
    </>
  );
}
