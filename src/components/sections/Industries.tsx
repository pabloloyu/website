import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { INDUSTRIES_PATH } from "@/lib/constants";
import { getIndustries, industrySlugs } from "@/lib/industries";
import styles from "./Industries.module.css";

export default async function Industries({ locale }: { locale: string }) {
  const t = await getTranslations("Industries");
  const industries = getIndustries(locale);

  return (
    <section id="industrias" className={styles.section} aria-labelledby="industries-title">
      <div className="studio-wrap">
        <header className={styles.heading}>
          <h2 id="industries-title">{t("title")}</h2>
          <p>{t("intro")}</p>
        </header>
        <ul className={styles.grid}>
          {industrySlugs.map((slug) => {
            const { name, summary } = industries[slug];
            const wide = slug === "fintech" || slug === "alimentos";
            const sizes = wide
              ? "(max-width: 680px) 90vw, (max-width: 1000px) 45vw, (max-width: 1504px) 52vw, 48rem"
              : "(max-width: 680px) 90vw, (max-width: 1000px) 45vw, (max-width: 1504px) 37vw, 34rem";

            return (
              <li key={slug} data-industry={slug} data-wide={wide || undefined}>
                <Link href={`${INDUSTRIES_PATH}/${slug}`} className={styles.card}>
                  <span className={styles.media}>
                    <Image
                      alt=""
                      src={`/images/industries/${slug}.webp`}
                      fill
                      sizes={sizes}
                      className={styles.image}
                    />
                  </span>
                  <div className={styles.body}>
                    <h3>{name}</h3>
                    <p>{summary}</p>
                    <span className={styles.arrow} aria-hidden="true">↗</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
