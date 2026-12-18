import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CompanyFeature } from "@/components/companies/CompanyShowcase";
import IndustryCaseStory from "@/components/visuals/IndustryCaseStory";
import { Link } from "@/i18n/navigation";
import { CALENDLY_URL, INDUSTRIES_PATH, SITE_NAME, SITE_URL } from "@/lib/constants";
import { getIndustryCaseFlow } from "@/lib/industryCaseFlows";
import { getIndustries, industrySlugs, type IndustrySlug } from "@/lib/industries";
import styles from "./page.module.css";

type IndustryPageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return industrySlugs.map((slug) => ({ slug }));
}

function getIndustrySlug(slug: string): IndustrySlug {
  const match = industrySlugs.find((industry) => industry === slug);
  if (!match) notFound();

  return match;
}

export async function generateMetadata({ params }: IndustryPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const industrySlug = getIndustrySlug(slug);
  const { name, description } = getIndustries(locale)[industrySlug];
  const path = `${INDUSTRIES_PATH}/${industrySlug}`;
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
  const industrySlug = getIndustrySlug(slug);
  setRequestLocale(locale);
  const t = await getTranslations("Industries");
  const { name, headline, description, workflows, example, preview } = getIndustries(locale)[industrySlug];
  const caseFlow = getIndustryCaseFlow(locale, industrySlug);
  const company = industrySlug === "construccion" ? "uopi" : industrySlug === "alimentos" ? "lumis" : null;
  const contact = new URL(CALENDLY_URL);
  contact.searchParams.set("utm_source", "nocoda");
  contact.searchParams.set("utm_content", industrySlug);

  return (
    <main id="main-content" className={`flex-1 ${styles.page}`} data-industry={industrySlug}>
      <section className={styles.hero} aria-labelledby="industry-title" data-industry-hero>
        <div className={styles.heroMedia}>
          <Image
            src={`/images/industry-covers/${industrySlug}.webp`}
            alt=""
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 760px) 100vw, (max-width: 1655px) 58vw, 60rem"
            className={styles.heroImage}
          />
        </div>
        <div className={`studio-wrap ${styles.heroInner}`}>
          <Link href="/#industrias" className={styles.back}>
            <span aria-hidden="true">←</span> {t("back")}
          </Link>
          <div className={styles.heroCopy}>
            <p className={styles.sector}>{name}</p>
            <h1 id="industry-title">{headline}</h1>
            <p className={styles.heroDescription}>{description}</p>
            <div className={styles.heroActions}>
              <a href="#caso" className={styles.caseLink}>
                {t("caseLink")} <span aria-hidden="true">↓</span>
              </a>
              <a href={contact.href} className={styles.heroContact}>
                {t("cta")} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="caso" className={styles.example} aria-labelledby="example-title">
        <div className={`studio-wrap ${styles.exampleInner}`}>
          <header className={styles.exampleHeading}>
            <div>
              <p className={styles.exampleLabel}>{example.label}</p>
              <h2 id="example-title">{example.title}</h2>
            </div>
            <p className={styles.description}>{example.description}</p>
          </header>
          <div className={styles.caseStage} data-industry-case-stage>
            <IndustryCaseStory slug={industrySlug} flow={caseFlow} preview={preview} exampleDataLabel={t("exampleData")} />
          </div>
        </div>
      </section>

      <section className={styles.workflow} aria-labelledby="workflow-title">
        <div className={`studio-wrap ${styles.workflowInner}`}>
          <div className={styles.workflowHeading}>
            <h2 id="workflow-title">{t("workflow")}</h2>
          </div>
          <dl className={styles.steps}>
            {workflows.map(({ title, description }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.workflowContact}>
            <a href={contact.href} className="studio-button">
              {t("cta")} <span aria-hidden="true">↗</span>
            </a>
            {company && (
              <aside className={styles.company}>
                <h3>{locale === "es" ? "Una empresa de NoCoda" : "A NoCoda company"}</h3>
                <CompanyFeature company={company} es={locale === "es"} />
              </aside>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
