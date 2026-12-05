import type { Industry, IndustrySlug } from "@/lib/industries";
import type { IndustryCaseFlow } from "@/lib/industryCaseFlows";
import styles from "./IndustryCaseStory.module.css";

type Props = {
  slug: IndustrySlug;
  flow: IndustryCaseFlow;
  preview: Industry["preview"];
  exampleDataLabel: string;
};

const caseForms = {
  fintech: ["dossier", "gate", "activation"],
  construccion: ["blueprint", "material", "register"],
  "recursos-humanos": ["profiles", "convergence", "followup"],
  alimentos: ["sources", "query", "automation"],
} satisfies Record<IndustrySlug, readonly [string, string, string]>;

export default function IndustryCaseStory({ slug, flow, preview, exampleDataLabel }: Props) {
  return (
    <div className={styles.story} data-industry-case={slug}>
      <figure aria-labelledby={`${slug}-case-sequence-title`}>
        <figcaption id={`${slug}-case-sequence-title`} className={styles.figureTitle}>{flow.label}</figcaption>
        <ol className={styles.sequence} role="list" data-case-sequence>
          {flow.steps.map(({ title, detail }, index) => (
            <li className={styles.step} key={title} data-case-step={index + 1}>
              <div className={styles.art} data-form={caseForms[slug][index]} aria-hidden="true">
                <div className={styles.relief}>
                  <i /><i /><i /><i /><i />
                </div>
              </div>
              <div className={styles.narrative}>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </figure>

      <details className={styles.records} data-example-records>
        <summary>
          {exampleDataLabel}
          <span className={styles.disclosureIcon} aria-hidden="true" />
        </summary>
        <table>
          <caption>{preview.title}</caption>
          <thead>
            <tr>{preview.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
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
      </details>
    </div>
  );
}
