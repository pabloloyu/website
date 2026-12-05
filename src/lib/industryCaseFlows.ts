import type { IndustrySlug } from "./industries";

type CaseStep = { title: string; detail: string };

export type IndustryCaseFlow = {
  label: string;
  steps: readonly [CaseStep, CaseStep, CaseStep];
};

const spanish: Record<IndustrySlug, IndustryCaseFlow["steps"]> = {
  fintech: [
    { title: "Alta del comercio", detail: "El comercio inicia su incorporación a seQura." },
    { title: "Acompañamiento con IA", detail: "Los agentes acompañan al comercio durante el alta." },
    { title: "Financiación al pagar", detail: "El comercio puede ofrecer financiación a sus clientes en el momento del pago." },
  ],
  construccion: [
    { title: "Remito en obra", detail: "El encargado adjunta el remito al parte diario." },
    { title: "Datos para revisar", detail: "La IA propone obra, insumo y cantidad. El responsable corrige o aprueba." },
    { title: "Movimiento en el ERP", detail: "Si la integración lo permite, el sistema registra el movimiento y conserva el vínculo con el remito." },
  ],
  "recursos-humanos": [
    { title: "Datos del CRM", detail: "El CRM de Seeds se conecta con las herramientas de operaciones de talento." },
    { title: "Panel de operaciones", detail: "El equipo reúne datos de sus propios sistemas en su espacio de trabajo." },
    { title: "Consultas y seguimientos", detail: "El equipo consulta conocimiento interno con el asistente y automatiza seguimientos." },
  ],
  alimentos: [
    { title: "Documentos de la empresa", detail: "La documentación de Muecas es la fuente que consulta el asistente." },
    { title: "Respuestas del asistente", detail: "El equipo puede hacer preguntas y recibir respuestas basadas en esa documentación." },
    { title: "Tareas automatizadas", detail: "El equipo recibió capacitación para mantener los flujos internos que automatizamos." },
  ],
};

const english: Record<IndustrySlug, IndustryCaseFlow["steps"]> = {
  fintech: [
    { title: "Merchant onboarding", detail: "The merchant starts onboarding with seQura." },
    { title: "AI guidance", detail: "AI agents support the merchant throughout onboarding." },
    { title: "Financing at checkout", detail: "The merchant can offer financing to customers at checkout." },
  ],
  construccion: [
    { title: "Site delivery note", detail: "The site supervisor attaches the delivery note to the daily report." },
    { title: "Fields for review", detail: "AI suggests the site, item and quantity. A reviewer corrects or approves them." },
    { title: "ERP transaction", detail: "Where the integration supports it, the system records the transaction and keeps it linked to the delivery note." },
  ],
  "recursos-humanos": [
    { title: "CRM data", detail: "Seeds connects its CRM to the tools it uses for talent operations." },
    { title: "Operations dashboard", detail: "The team brings data from its own systems into its workspace." },
    { title: "Answers and follow-ups", detail: "The team can search internal knowledge with the assistant and automate follow-ups." },
  ],
  alimentos: [
    { title: "Company documents", detail: "The assistant draws on Muecas’s internal documentation." },
    { title: "Answers from the assistant", detail: "The team can ask questions and receive answers grounded in those documents." },
    { title: "Automated tasks", detail: "We trained the team to maintain the internal workflows we automated." },
  ],
};

export function getIndustryCaseFlow(locale: string, slug: IndustrySlug): IndustryCaseFlow {
  return locale === "en"
    ? { label: "Illustrative walkthrough", steps: english[slug] }
    : { label: "Recorrido ilustrativo", steps: spanish[slug] };
}
