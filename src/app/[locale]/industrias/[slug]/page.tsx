import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CALENDLY_URL, INDUSTRIES_PATH, SITE_NAME, SITE_URL } from "@/lib/constants";
import { getIndustries, industrySlugs } from "@/lib/industries";
import styles from "./page.module.css";

type IndustryPageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return industrySlugs.map((slug) => ({ slug }));
}

function getIndustry(locale: string, slug: string) {
  const match = industrySlugs.find((industry) => industry === slug);
  if (!match) notFound();

  return getIndustries(locale)[match];
}

export async function generateMetadata({ params }: IndustryPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const { name, description } = getIndustry(locale, slug);
  const path = `${INDUSTRIES_PATH}/${slug}`;
  const url = `${SITE_URL}/${locale}${path}`;
  const es = `${SITE_URL}/es${path}`;
  const en = `${SITE_URL}/en${path}`;
  const title = `${name} | ${SITE_NAME}`;

  return {
    title,
    description,
    alternates: { canonical: url, languages: { es, en, "x-default": es } },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: locale === "es" ? "es_AR" : "en_US",
      type: "website",
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function IndustryPage({ params }: IndustryPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Industries");
  const { name, headline, description, workflows, example, preview } = getIndustry(locale, slug);
  const contact = new URL(CALENDLY_URL);
  contact.searchParams.set("utm_source", "nocoda");
  contact.searchParams.set("utm_content", slug);

  return (
    <main id="main-content" className="flex-1">
      <section className={styles.hero} aria-labelledby="industry-title">
        <div className={`studio-wrap ${styles.heroInner}`}>
          <Link href="/#industrias" className="studio-text-link">
            <span aria-hidden="true">←</span> {t("back")}
          </Link>
          <p className="studio-eyebrow"><span className="signal-line" aria-hidden="true" />{name}</p>
          <h1 id="industry-title">{headline}</h1>
          <p className={styles.description}>{description}</p>
          <a href={contact.href} className="studio-button">
            {t("cta")} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className={`studio-wrap ${styles.workflow}`} aria-labelledby="workflow-title">
        <h2 id="workflow-title">{t("workflow")}</h2>
        <dl className={styles.steps}>
          {workflows.map(({ title, description }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.example} aria-labelledby="example-title">
        <div className={`studio-wrap ${styles.exampleInner}`}>
          <div>
            <p className="studio-eyebrow"><span className="signal-line" aria-hidden="true" />{example.label}</p>
            <h2 id="example-title">{example.title}</h2>
            <p className={styles.description}>{example.description}</p>
            <a href={contact.href} className="studio-button studio-button--ink">
              {t("cta")} <span aria-hidden="true">↗</span>
            </a>
          </div>
          <figure className={styles.preview}>
            <figcaption>{t("exampleData")}</figcaption>
            <table>
              <caption>{preview.title}</caption>
              <thead>
                <tr>
                  {preview.columns.map((column) => <th key={column} scope="col">{column}</th>)}
                </tr>
              </thead>
              <tbody>
                {preview.rows.map(({ item, source, status }) => (
                  <tr key={item}>
                    <th scope="row">{item}</th>
                    <td>{source}</td>
                    <td>{status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        </div>
      </section>
    </main>
  );
}
