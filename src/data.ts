export type Bi = { en: string; de: string };

export type Project = { who: Bi; title: Bi; text: Bi; fact: Bi };

const same = (s: string): Bi => ({ en: s, de: s });
const p = (who: Bi | string, title: Bi | string, text: Bi, fact: Bi | string): Project => ({
  who: typeof who === 'string' ? same(who) : who,
  title: typeof title === 'string' ? same(title) : title,
  text,
  fact: typeof fact === 'string' ? same(fact) : fact,
});
const personal: Bi = { en: 'Personal project', de: 'Eigenes Projekt' };

export const work: Project[] = [
  p('Faysal Bank', { en: 'Customer 360 lead management', de: 'Customer-360-Lead-Management' },
    { en: 'I led a team of 7 that built this lead-management platform. It was rolled out to all 900 branches.', de: 'Ich habe ein siebenköpfiges Team geleitet, das diese Lead-Management-Plattform gebaut hat. Sie wurde in allen 900 Filialen eingeführt.' },
    { en: '900 branches', de: '900 Filialen' }),
  p('Adamjee Insurance', { en: 'KYC identity verification', de: 'KYC-Identitätsprüfung' },
    { en: 'Automates customer identity checks and data retrieval so the insurer meets regulatory requirements. Deployed to UAT and production on IIS.', de: 'Automatisiert Identitätsprüfungen und Datenabfragen, damit der Versicherer die regulatorischen Vorgaben erfüllt. Auf IIS in UAT und Produktion ausgerollt.' },
    { en: 'Regulatory', de: 'Regulatorik' }),
  p('Etisalat', { en: 'Accrual tracking portal', de: 'Portal für Rückstellungen' },
    { en: 'Moved multi-level approvals and team messages into one portal. Manual work dropped by 50%.', de: 'Mehrstufige Freigaben und Teamnachrichten laufen jetzt über ein Portal. Der manuelle Aufwand sank um 50 %.' },
    { en: '50% less manual work', de: '50 % weniger Handarbeit' }),
  p('British American Tobacco', { en: 'Price elasticity platform', de: 'Plattform für Preiselastizität' },
    { en: 'I moved compute-heavy pricing algorithms to Azure Functions and built Plotly dashboards for the analysts.', de: 'Ich habe rechenintensive Preisalgorithmen in Azure Functions verlagert und Plotly-Dashboards für die Analysten gebaut.' },
    'Azure Functions'),
  p('PwC', { en: 'Financial reporting automation', de: 'Automatisiertes Finanzreporting' },
    { en: 'Automated American Express financial reporting end to end with Python and Power Automate.', de: 'Das Finanzreporting für American Express läuft mit Python und Power Automate von Anfang bis Ende automatisch.' },
    'Power Automate'),
  p(personal, 'Reel Rally',
    { en: 'A marketplace where brands pay creators for short videos. Brands run campaigns and review the submissions.', de: 'Ein Marktplatz, auf dem Marken Creator für kurze Videos bezahlen. Marken starten Kampagnen und prüfen die Einreichungen.' },
    { en: 'Marketplace', de: 'Marktplatz' }),
  p(personal, 'Lab Swipe',
    { en: 'Students swipe through research topics to find a supervisor, keep a shortlist and send personalised emails.', de: 'Studierende wischen durch Forschungsthemen, um eine Betreuung zu finden, führen eine Merkliste und verschicken persönliche E-Mails.' },
    'Matching'),
  p({ en: 'University project', de: 'Uni-Projekt' }, { en: 'Sudoku in x86 assembly', de: 'Sudoku in x86-Assembler' },
    { en: 'A graphical Sudoku game for DOS, written in x86 assembly using VGA mode 13h.', de: 'Ein grafisches Sudoku für DOS, geschrieben in x86-Assembler im VGA-Modus 13h.' },
    { en: 'Assembly', de: 'Assembler' }),
];

export const aiProjects: Project[] = [
  p('IMPEL', { en: 'AI web scraping platform', de: 'KI-Plattform für Web-Scraping' },
    { en: 'A low-code scraper. LLM agents with tool calling read each site and pull out the data.', de: 'Ein Low-Code-Scraper. LLM-Agenten mit Tool Calling lesen jede Website und ziehen die Daten heraus.' },
    { en: '95% extraction accuracy', de: '95 % Extraktionsgenauigkeit' }),
  p(personal, { en: 'Document assistant (RAG)', de: 'Dokumentenassistent (RAG)' },
    { en: 'A chatbot for internal PDFs. It splits them into chunks, stores embeddings in ChromaDB and answers from the matching passages.', de: 'Ein Chatbot für interne PDFs. Er zerlegt sie in Abschnitte, speichert Embeddings in ChromaDB und antwortet anhand der passenden Stellen.' },
    'RAG, ChromaDB'),
  p('Power Platform', { en: 'Copilot for Dataverse', de: 'Copilot für Dataverse' },
    { en: 'Microsoft Copilot inside a Power Apps solution. People ask questions in plain language and get answers from a fixed set of Dataverse tables.', de: 'Microsoft Copilot in einer Power-Apps-Lösung. Man stellt Fragen in Alltagssprache und bekommt Antworten aus festgelegten Dataverse-Tabellen.' },
    'Copilot, Dataverse'),
  p(personal, { en: 'Invoice and receipt extraction', de: 'Rechnungen und Belege auslesen' },
    { en: "Reads PDFs, scans and phone photos and extracts the vendor, dates, line items, tax and totals. If the totals don't add up it tries again, and if that fails a person reviews it. Approved results export to CSV.", de: 'Liest PDFs, Scans und Handyfotos und erkennt Lieferant, Datum, Positionen, Steuer und Summen. Stimmen die Summen nicht, gibt es einen zweiten Versuch, danach prüft ein Mensch. Freigegebene Ergebnisse gehen als CSV raus.' },
    { en: 'Human review', de: 'Manuelle Prüfung' }),
  p(personal, 'Call Pickle',
    { en: 'An AI phone agent for restaurants. It answers delivery questions and takes orders from whatever menu it is given.', de: 'Ein KI-Telefonagent für Restaurants. Er beantwortet Fragen zur Lieferung und nimmt Bestellungen nach der jeweiligen Speisekarte an.' },
    { en: 'Voice agent', de: 'Sprachagent' }),
  p(personal, { en: 'AI agent web scraper', de: 'KI-Agent für Web-Scraping' },
    { en: 'An agent that drives a browser to scrape a website and extracts the data with tools.', de: 'Ein Agent, der einen Browser steuert, eine Website durchsucht und die Daten mit Tools extrahiert.' },
    { en: 'Browser automation', de: 'Browser-Automatisierung' }),
];

/** Tool name → icon file in public/img/icons. */
export const skills: { title: Bi; tools: [name: string, icon: string][] }[] = [
  { title: { en: 'AI & LLM', de: 'KI & LLM' }, tools: [
    ['LLM agents', 'agents'], ['RAG', 'rag'], ['LangChain', 'langchain'], ['LangGraph', 'langgraph'], ['OpenAI API', 'openai'],
    ['Azure OpenAI', 'microsoftazure'], ['MCP', 'modelcontextprotocol'], ['Embeddings', 'embeddings'], ['Vector databases', 'vectordb'],
    ['ChromaDB', 'chroma'], ['Hugging Face', 'huggingface'], ['Tool calling', 'toolcalling'], ['Prompt engineering', 'prompt']] },
  { title: same('Frontend'), tools: [
    ['TypeScript', 'typescript'], ['Angular', 'angular'], ['React', 'react'], ['Next.js', 'nextdotjs'], ['Tailwind', 'tailwindcss'],
    ['Storybook', 'storybook'], ['D3.js', 'd3']] },
  { title: { en: 'Backend & data', de: 'Backend & Daten' }, tools: [
    ['Node.js', 'nodedotjs'], ['Python', 'python'], ['FastAPI', 'fastapi'], ['PostgreSQL', 'postgresql'], ['MongoDB', 'mongodb'],
    ['Snowflake', 'snowflake'], ['Kafka', 'apachekafka'], ['Azure Fabric', 'fabric']] },
  { title: same('Cloud & DevOps'), tools: [
    ['Azure', 'microsoftazure'], ['Azure Functions', 'azurefunctions'], ['AWS', 'amazonaws'], ['Docker', 'docker'],
    ['Kubernetes', 'kubernetes'], ['Terraform', 'terraform'], ['GitHub Actions', 'githubactions']] },
];

export const c360: { src: string; cap: Bi }[] = [
  { src: 'img/c360-customer.jpg', cap: { en: "Customer 360: one view of a customer's details, balances, products and complaints (customer data blurred)", de: 'Customer 360: alle Daten, Salden, Produkte und Beschwerden eines Kunden auf einen Blick (Kundendaten unkenntlich gemacht)' } },
  { src: 'img/c360-products.jpg', cap: { en: 'Current products and services, shown as cards', de: 'Aktuelle Produkte und Services als Karten' } },
  { src: 'img/c360-performance.jpg', cap: { en: 'Performance management dashboard for relationship officers', de: 'Dashboard zur Leistungssteuerung der Kundenbetreuer' } },
  { src: 'img/c360-distribution.jpg', cap: { en: 'Distribution head dashboard with deposit mix and trends', de: 'Dashboard für die Vertriebsleitung mit Einlagenmix und Trends' } },
  { src: 'img/c360-flows.jpg', cap: { en: 'Daily inflow and outflow dashboard', de: 'Dashboard für tägliche Zu- und Abflüsse' } },
];

export type Cert =
  | { kind: 'image'; src: string; title: string; org: string; cap: Bi; alt: string; top?: boolean }
  | { kind: 'progress'; title: string; org: string }
  | { kind: 'course'; title: string };

const ms = (file: string, name: string, short: string): Cert => {
  const full = `Microsoft Certified: ${name} Associate`;
  return { kind: 'image', src: `img/${file}`, title: short, org: 'Microsoft · Associate', cap: same(full), alt: full };
};

export const ieltsCap: Bi = {
  en: 'IELTS Academic · overall band 7.0, CEFR C1 · British Council (personal details hidden)',
  de: 'IELTS Academic · Gesamtergebnis 7.0, GER C1 · British Council (persönliche Daten verdeckt)',
};

export const msCerts: Cert[] = [
  ms('cert-agents.jpg', 'Azure AI Apps and Agents Developer', 'Azure AI Apps and Agents Developer'),
  ms('cert-cloud.jpg', 'Azure AI Cloud Developer', 'Azure AI Cloud Developer'),
  ms('cert-power.jpg', 'Power Platform Developer', 'Power Platform Developer'),
  { kind: 'progress', title: 'Claude Certified Architect', org: 'Anthropic' },
];

export const learningCerts: Cert[] = [
  { kind: 'image', src: 'img/cert-ielts.jpg', title: 'IELTS Academic (C1)', org: 'British Council · Band 7.0', cap: ieltsCap, alt: 'IELTS Academic test report, band 7.0, C1', top: true },
  ...[
    'Using Python for Automation',
    'Level Up: Advanced SQL',
    'Node.js Essential Training',
    'Local AI: Build a RAG Model from Scratch with Open-Source Tools',
    'Micro Front-End Architecture with React',
    'Hands-On AI: Build a Generative Language Model from Scratch',
    'Angular: Building Large Applications',
  ].map((title): Cert => ({ kind: 'course', title })),
];

export const RESUME_URL = 'https://hassan-ghaffar-portfolio.lovable.app/__l5e/assets-v1/1f23b533-10e8-4b79-9281-682cc5609562/Hassan_Ghaffar_CV.pdf';

export const navItems = [
  { id: 'about', k: 'n.about', top: 'n.about' },
  { id: 'certs', k: 'n.certs', top: 'n.certs' },
  { id: 'work', k: 'n.work', top: 'n.work' },
  { id: 'ai', k: 'n.ai', top: 'n.ai2' },
  { id: 'experience', k: 'n.exp', top: 'n.exp' },
  { id: 'skills', k: 'n.skills', top: null },
  { id: 'languages', k: 'n.lang', top: 'n.lang' },
  { id: 'contact', k: 'n.contact', top: 'n.contact' },
] as const;
