export const industrySlugs = ["fintech", "construccion", "recursos-humanos", "alimentos"] as const;

export type IndustrySlug = (typeof industrySlugs)[number];

export type Industry = {
  name: string;
  headline: string;
  description: string;
  summary: string;
  workflows: { title: string; description: string }[];
  preview: {
    title: string;
    columns: readonly [string, string, string];
    rows: readonly { item: string; source: string; status: string }[];
  };
  example: { label: string; title: string; description: string };
};

const es: Record<IndustrySlug, Industry> = {
  fintech: {
    name: "Fintech y servicios financieros",
    headline: "Cada alta y conciliación, con un estado claro.",
    description: "Seguimos expedientes y transacciones con tu equipo para reconstruir las reglas que hoy viven repartidas entre sistemas, planillas y correos. Conectamos esas fuentes en un panel de operaciones con IA para clasificar documentos, explicar excepciones y asistir a quienes toman las decisiones.",
    summary: "Altas, conciliaciones y seguimiento de excepciones en un mismo panel.",
    workflows: [
      { title: "Altas y documentación", description: "La IA extrae datos de los comprobantes y señala faltantes. El equipo revisa cada expediente con los documentos y el historial a mano." },
      { title: "Conciliación de movimientos", description: "Cruzamos liquidaciones con los movimientos registrados. Las diferencias van a una cola de revisión que muestra los importes y sus fuentes." },
      { title: "Seguimiento operativo", description: "El panel muestra el estado de cada caso, quién lo tiene asignado y qué falta resolver. Las aprobaciones quedan registradas." },
    ],
    preview: {
      title: "Mesa de operaciones",
      columns: ["Caso", "Registro de origen", "Estado"],
      rows: [
        { item: "Alta de comercio", source: "Solicitud 014", status: "En revisión" },
        { item: "Diferencia de liquidación", source: "Liquidación 082", status: "Por conciliar" },
        { item: "Actualización de cuenta", source: "Expediente 037", status: "Aprobada" },
      ],
    },
    example: {
      label: "Trabajo con clientes",
      title: "seQura · Alta de comercios",
      description: "Construimos agentes de IA para acompañar la incorporación de comercios, desde el alta hasta que pueden ofrecer financiación a sus clientes al momento del pago.",
    },
  },
  construccion: {
    name: "Construcción",
    headline: "Conectá lo que pasa en obra con el sistema de gestión.",
    description: "Trabajamos en obra con tu equipo desde el inicio. Reconstruimos cómo se registran los partes, cómo se mueven los materiales y dónde se aprueban los costos. Integramos una plataforma de marca blanca con IA y la conectamos al ERP existente, como Softland, según las integraciones disponibles.",
    summary: "Partes de obra, materiales y costos conectados con el ERP que ya usás.",
    workflows: [
      { title: "Partes diarios de obra", description: "El equipo carga avances y novedades desde el lugar de trabajo. La IA prepara un resumen con enlaces a los partes originales para que el responsable lo revise." },
      { title: "Movimientos de materiales", description: "Cruzamos entradas, salidas y devoluciones por obra. El panel señala diferencias y conserva el vínculo con los remitos." },
      { title: "Costos y avance", description: "El tablero reúne consumos, costos y avance por frente de obra. Si el ERP lo admite, los movimientos revisados se pueden registrar allí con la aprobación correspondiente." },
    ],
    preview: {
      title: "Control diario de obra",
      columns: ["Movimiento", "Registro de origen", "Estado"],
      rows: [
        { item: "Ingreso de hierro", source: "Remito 028", status: "En revisión" },
        { item: "Avance de excavación", source: "Parte diario 016", status: "Validado" },
        { item: "Devolución de encofrado", source: "Vale de depósito 042", status: "En ERP" },
      ],
    },
    example: {
      label: "Ejemplo de flujo",
      title: "Del remito en obra al movimiento en el ERP",
      description: "Un encargado adjunta un remito a un parte. La IA propone la obra, el insumo y la cantidad a partir del documento. El responsable corrige o aprueba la propuesta, y el sistema registra el movimiento donde la integración lo permite. El equipo puede consultar cómo se originó cada dato.",
    },
  },
  "recursos-humanos": {
    name: "Recursos humanos y talento",
    headline: "Del pedido de una búsqueda al seguimiento de cada perfil.",
    description: "Reconstruimos con tu equipo cómo entra un pedido, qué datos se reusan y quién interviene en cada etapa. Conectamos el CRM, el sistema de selección, los documentos y el conocimiento interno en un espacio de trabajo con IA para consultar información y preparar seguimientos.",
    summary: "Búsquedas, perfiles y seguimientos conectados con tus herramientas de talento.",
    workflows: [
      { title: "Pedidos y búsquedas", description: "Centralizamos los requisitos de cada búsqueda, sus cambios y las personas responsables, manteniendo la conexión con el sistema donde se originó el pedido." },
      { title: "Seguimiento de perfiles", description: "La IA resume notas, prepara recordatorios y propone mensajes para revisar. El equipo de talento decide qué perfiles avanzan." },
      { title: "Panel de operaciones", description: "El panel muestra qué búsquedas están abiertas, qué entrevistas están pendientes y qué necesita respuesta. Cada dato enlaza a su registro de origen." },
    ],
    preview: {
      title: "Seguimiento de búsquedas",
      columns: ["Búsqueda", "Último registro", "Estado"],
      rows: [
        { item: "Analista de datos", source: "Pedido 019", status: "Abierta" },
        { item: "Diseñador de producto", source: "Nota de entrevista", status: "Pendiente de devolución" },
        { item: "Ingeniero de soporte", source: "Calendario del equipo", status: "Entrevista coordinada" },
      ],
    },
    example: {
      label: "Trabajo con clientes",
      title: "Seeds · Operaciones de talento",
      description: "Conectamos su CRM, un panel de operaciones y un asistente de conocimiento interno. El equipo puede consultar información y automatizar seguimientos con datos de sus propios sistemas.",
    },
  },
  alimentos: {
    name: "Ingeniería en alimentos",
    headline: "De la línea de producción al historial de cada lote.",
    description: "Seguimos el trabajo con producción y calidad para reconstruir cómo se generan y usan los registros de fórmulas, lotes y controles. Conectamos los sistemas existentes en un panel o plataforma a medida, con IA para buscar procedimientos y preparar reportes que remiten a sus fuentes.",
    summary: "Lotes, controles de calidad y procedimientos consultables desde la operación.",
    workflows: [
      { title: "Historial de lotes", description: "Vinculamos materias primas, registros de producción y controles para que calidad pueda seguir el recorrido de un lote desde el mismo panel." },
      { title: "Desvíos de producción", description: "El sistema reúne los hallazgos de cada control, su responsable y el estado de la revisión. La IA organiza los antecedentes para que el equipo evalúe el desvío." },
      { title: "Procedimientos en planta", description: "Un asistente consulta la documentación interna y muestra el procedimiento del que proviene cada respuesta." },
    ],
    preview: {
      title: "Seguimiento de lotes",
      columns: ["Registro", "Registro de origen", "Estado"],
      rows: [
        { item: "Lote 022 · Envasado", source: "Control de sellado", status: "Registrado" },
        { item: "Lote 023 · Mezcla", source: "Parte de producción", status: "En revisión" },
        { item: "Lote 024 · Tostado", source: "Registro de temperatura", status: "Pendiente de control" },
      ],
    },
    example: {
      label: "Trabajo con clientes",
      title: "Muecas · Asistente interno",
      description: "Construimos un asistente que responde preguntas a partir de documentos de la empresa, automatizamos tareas internas y capacitamos al equipo para mantenerlas.",
    },
  },
};

const en: Record<IndustrySlug, Industry> = {
  fintech: {
    name: "Fintech and financial services",
    headline: "Know where every application and reconciliation stands.",
    description: "We follow applications and transactions with your team to reconstruct the rules scattered across systems, spreadsheets and email. We connect those sources in an operations dashboard with AI to classify documents, explain exceptions and support the people making decisions.",
    summary: "Onboarding, reconciliation and exception handling in one dashboard.",
    workflows: [
      { title: "Onboarding and documents", description: "AI extracts data from supporting documents and flags missing information. Staff review each application with its documents and history in view." },
      { title: "Transaction reconciliation", description: "We match settlement records against recorded transactions. Discrepancies go into a review queue that shows each amount and its source." },
      { title: "Operations dashboard", description: "The dashboard shows each case’s status, owner and next steps. Approvals are recorded." },
    ],
    preview: {
      title: "Operations dashboard",
      columns: ["Case", "Source record", "Status"],
      rows: [
        { item: "Merchant onboarding", source: "Application 014", status: "Under review" },
        { item: "Settlement discrepancy", source: "Settlement 082", status: "Needs reconciliation" },
        { item: "Account update", source: "Case 037", status: "Approved" },
      ],
    },
    example: {
      label: "Client work",
      title: "seQura · Merchant onboarding",
      description: "We built AI agents to support merchants from initial onboarding through offering financing to their customers at checkout.",
    },
  },
  construccion: {
    name: "Construction",
    headline: "Connect what happens on site to the systems you run.",
    description: "We work alongside your team on site from the start. We reconstruct how crews log daily progress, track materials and approve costs. We connect a white-label platform with AI to your existing ERP, such as Softland, wherever the available integrations support it.",
    summary: "Daily site reports, materials and costs connected to the ERP you already use.",
    workflows: [
      { title: "Daily site reports", description: "Crews log progress and issues from the site. AI prepares a summary with links to the original reports for the supervisor to review." },
      { title: "Material movements", description: "We reconcile receipts, issues and returns by site. The dashboard flags differences and links back to delivery notes." },
      { title: "Costs and progress", description: "The dashboard brings material use, costs and progress together by work area. Where the ERP supports it, reviewed transactions can be posted there after approval." },
    ],
    preview: {
      title: "Daily site controls",
      columns: ["Movement", "Source record", "Status"],
      rows: [
        { item: "Steel delivery", source: "Delivery note 028", status: "Under review" },
        { item: "Excavation progress", source: "Daily report 016", status: "Verified" },
        { item: "Formwork return", source: "Warehouse slip 042", status: "Posted to ERP" },
      ],
    },
    example: {
      label: "Illustrative workflow",
      title: "From a site delivery note to an ERP transaction",
      description: "A site supervisor attaches a delivery note to a daily report. AI reads the document and proposes a site, item and quantity. A reviewer corrects or approves the proposal, and the system records the transaction where the integration supports it. The team can trace each field back to its source.",
    },
  },
  "recursos-humanos": {
    name: "Human resources and talent",
    headline: "Follow each role from the first request to the next step.",
    description: "We work with your team to reconstruct how a hiring request arrives, what information gets reused and who handles each stage. We connect your CRM, applicant tracking system, documents and internal knowledge in a workspace with AI for finding information and preparing follow-ups.",
    summary: "Open roles, candidate records and follow-ups connected to your talent tools.",
    workflows: [
      { title: "Hiring requests and open roles", description: "We bring role requirements, changes and owners together and link each request back to the system where it started." },
      { title: "Candidate follow-up", description: "AI summarises notes, prepares reminders and drafts messages for review. Talent teams decide which candidates advance." },
      { title: "Operations dashboard", description: "See open roles, pending interviews and conversations that need a reply. Each item links to its original record." },
    ],
    preview: {
      title: "Hiring pipeline",
      columns: ["Role", "Latest record", "Status"],
      rows: [
        { item: "Data analyst", source: "Request 019", status: "Open" },
        { item: "Product designer", source: "Interview notes", status: "Awaiting feedback" },
        { item: "Support engineer", source: "Team calendar", status: "Interview scheduled" },
      ],
    },
    example: {
      label: "Client work",
      title: "Seeds · Talent operations",
      description: "We connected its CRM, an operations dashboard and an assistant that searches internal knowledge. The team can look up information and automate follow-ups using data from its own systems.",
    },
  },
  alimentos: {
    name: "Food engineering",
    headline: "Trace each batch back to the production line.",
    description: "We work with production and quality teams to reconstruct how they create and use formulation, batch and inspection records. We connect existing systems in a tailored dashboard or platform with AI to find procedures and draft reports that point back to their sources.",
    summary: "Batch records, quality checks and procedures accessible from the production floor.",
    workflows: [
      { title: "Batch history", description: "We link raw materials, production records and quality checks so the quality team can trace a batch from one dashboard." },
      { title: "Production deviations", description: "The system keeps inspection findings, owners and review status together. AI gathers the relevant history for the team to review each deviation." },
      { title: "Plant procedures", description: "An assistant searches internal documentation and shows the procedure that supports each answer." },
    ],
    preview: {
      title: "Batch tracking",
      columns: ["Record", "Source record", "Status"],
      rows: [
        { item: "Batch 022 · Packaging", source: "Seal check", status: "Recorded" },
        { item: "Batch 023 · Mixing", source: "Production report", status: "Under review" },
        { item: "Batch 024 · Roasting", source: "Temperature log", status: "Awaiting inspection" },
      ],
    },
    example: {
      label: "Client work",
      title: "Muecas · Internal assistant",
      description: "We built an assistant that answers questions from company documents, automated internal tasks and trained the team to maintain those workflows.",
    },
  },
};

export function getIndustries(locale: string): Record<IndustrySlug, Industry> {
  return locale === "en" ? en : es;
}
