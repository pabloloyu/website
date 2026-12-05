import { getTranslations } from "next-intl/server";
import ServicesExplorer, { type ServiceChapter } from "./ServicesExplorer";
import styles from "./Services.module.css";

const capabilities = [
  { key: "operations", id: "sistemas-operativos" },
  { key: "products", id: "productos-digitales" },
  { key: "ai", id: "ia-aplicada" },
  { key: "infrastructure", id: "datos-e-infraestructura" },
] as const;

export default async function Services() {
  const t = await getTranslations("Services");
  const chapters: ServiceChapter[] = capabilities.map(({ key, id }) => ({
    id,
    title: t(`${key}.title`),
    description: t(`${key}.description`),
    examples: t.raw(`${key}.examples`),
  }));

  return (
    <section id="servicios" aria-labelledby="services-title" className={styles.section}>
      <div id="impacto" className={`studio-wrap ${styles.inner}`}>
        <ServicesExplorer
          title={t("title")}
          introduction={t("intro")}
          clientsLabel={t("clients")}
          chapters={chapters}
        />
      </div>
    </section>
  );
}
