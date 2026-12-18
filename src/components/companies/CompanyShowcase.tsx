import Image from "next/image";
import { COMPANIES, type Company } from "@/lib/constants";
import { companyCopy } from "./companyCopy";
import DemoLink from "./DemoLink";
import styles from "./CompanyShowcase.module.css";

function CompanyLogo({ company }: { company: Company }) {
  const brand = COMPANIES[company];
  return <Image className={styles.logo} src={brand.logo} width={112} height={32} unoptimized alt={brand.name} />;
}

export function CompanyFeature({ company, es }: { company: Company; es: boolean }) {
  const lumis = company === "lumis";
  const { title, tagline } = companyCopy[company][es ? "es" : "en"];

  return (
    <DemoLink company={company} es={es} className={styles.feature}>
      <span className={styles.scene} aria-hidden="true">
        <Image src={lumis ? "/companies/lumis/factory-ceiling.webp" : "/companies/obra.webp"} fill alt=""
          sizes="(max-width: 680px) 58vw, (max-width: 1504px) 29vw, 445px" />
        {lumis && <span className={styles.detections}><i /><i /><i /></span>}
      </span>
      <span className={styles.label}>
        <CompanyLogo company={company} />
        <span className={styles.title}>{title}</span>
        <span className={styles.detail}>{tagline}</span>
        <span className={styles.action}>{es ? "Probar demo" : "Try demo"}
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M3 12h17m-7-7 7 7-7 7" />
          </svg>
        </span>
      </span>
    </DemoLink>
  );
}

export default function CompanyShowcase({ es }: { es: boolean }) {
  return (
    <section className={`studio-wrap ${styles.row}`} id="empresas" aria-labelledby="company-heading">
      <h2 id="company-heading">{es ? "Empresas de NoCoda" : "NoCoda companies"}</h2>
      <div className={styles.companies}>
        <CompanyFeature company="lumis" es={es} />
        <CompanyFeature company="uopi" es={es} />
      </div>
    </section>
  );
}
