import { getImageProps } from "next/image";
import { getTranslations } from "next-intl/server";
import { CALENDLY_URL } from "@/lib/constants";
import WorktableMotion from "./WorktableMotion";
import ClientMarquee from "./ClientMarquee";
import styles from "./Hero.module.css";

export default async function Hero() {
  const t = await getTranslations("Hero");
  const image = { alt: "", loading: "eager", fetchPriority: "high" } as const;
  const { props: desktop } = getImageProps({
    ...image, src: "/images/worktable/landscape.webp", width: 1870, height: 841, sizes: "83vw",
  });
  const { props: mobile } = getImageProps({
    ...image, src: "/images/worktable/portrait.webp", width: 1002, height: 668, sizes: "100vw",
  });

  return (
    <>
      <section className={styles.hero} aria-labelledby="field-title">
        <div className={`studio-wrap ${styles.inner}`}>
          <div className={styles.copy}>
            <p className={styles.discipline}>Forward Deployed Engineering</p>
            <h1 id="field-title">{t.rich("title", { em: (word) => <em>{word}</em> })}</h1>
            <p className={styles.intro}>{t("subtitle")}</p>
            <div className={styles.actions}>
              <a className={styles.contact} href={CALENDLY_URL}>{t("cta")} <span aria-hidden="true">↗</span></a>
              <a className={styles.work} href="#servicios">{t("work")} <span aria-hidden="true">↓</span></a>
            </div>
          </div>
        </div>
        <WorktableMotion pauseLabel={t("pauseFilm")} playLabel={t("playFilm")}>
          <picture>
            <source media="(prefers-reduced-motion: no-preference) and (max-width: 700px)" srcSet="/media/worktable/studio-mobile.webp" />
            <source media="(prefers-reduced-motion: no-preference)" srcSet="/media/worktable/studio-wide.webp" />
            <source media="(max-width: 700px)" srcSet={mobile.srcSet} sizes={mobile.sizes} width={1002} height={668} />
            <img {...desktop} alt="" />
          </picture>
        </WorktableMotion>
      </section>
      <ClientMarquee />
    </>
  );
}
