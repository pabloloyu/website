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
        <ul className={styles.index} role="list">
          {industrySlugs.map((slug) => {
            const { name, summary } = industries[slug];

            return (
              <li key={slug}>
                <Link
                  href={`${INDUSTRIES_PATH}/${slug}`}
                  className={styles.cover}
                  data-industry={slug}
                >
                  <Image
                    alt=""
                    src={`/images/industry-covers/${slug}.webp`}
                    fill
                    sizes="(max-width: 630px) 90vw, (max-width: 1060px) 45vw, (max-width: 1504px) 23vw, 21rem"
                    className={styles.image}
                  />
                  <span className={styles.arrow} aria-hidden="true">↗</span>
                  <div className={styles.caption}>
                    <h3>{name}</h3>
                    <p>{summary}</p>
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
