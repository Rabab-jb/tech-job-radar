import { extractSkills, inferRole, inferSeniority, inferWorkMode } from '../skills/skill-extractor';

/**
 * SYNTHETIC demo data. The skill frequencies below are illustrative assumptions used to
 * make the dashboard usable out of the box. They are NOT real market statistics.
 * Import real postings with POST /postings to analyse the real market.
 */

type RoleKey = 'fullstack' | 'frontend' | 'backend' | 'bi' | 'software';

interface RoleTemplate {
  titles: string[];
  /** [skill text as it would appear in an ad, probability 0-1] */
  skills: [string, number][];
  baseSalary: number;
}

const TEMPLATES: Record<RoleKey, RoleTemplate> = {
  fullstack: {
    titles: ['Full Stack Developer', 'Desarrollador Full Stack', 'Programador Full Stack'],
    baseSalary: 34000,
    skills: [
      ['Angular', 0.55], ['React', 0.35], ['TypeScript', 0.6], ['JavaScript', 0.4], ['Java', 0.4], ['Spring Boot', 0.35],
      ['Node.js', 0.4], ['NestJS', 0.12], ['SQL', 0.65], ['PostgreSQL', 0.3], ['MySQL', 0.2], ['MongoDB', 0.12],
      ['Docker', 0.45], ['Kubernetes', 0.15], ['Git', 0.8], ['CI/CD', 0.4], ['Jenkins', 0.15], ['AWS', 0.3], ['Azure', 0.2],
      ['APIs REST', 0.75], ['microservicios', 0.3], ['Jest', 0.12], ['JUnit', 0.12], ['Scrum', 0.35], ['metodologías ágiles', 0.3],
    ],
  },
  frontend: {
    titles: ['Frontend Developer', 'Desarrollador Frontend', 'Angular Developer', 'React Developer'],
    baseSalary: 32000,
    skills: [
      ['Angular', 0.55], ['React', 0.45], ['Vue', 0.08], ['TypeScript', 0.8], ['JavaScript', 0.55], ['RxJS', 0.3], ['NgRx', 0.12],
      ['Angular Material', 0.12], ['PrimeNG', 0.08], ['HTML5', 0.7], ['CSS3', 0.6], ['SCSS', 0.3], ['Git', 0.85],
      ['APIs REST', 0.65], ['Jest', 0.2], ['Jasmine', 0.15], ['Karma', 0.15], ['Cypress', 0.15], ['CI/CD', 0.25], ['Scrum', 0.35],
    ],
  },
  backend: {
    titles: ['Backend Developer', 'Desarrollador Backend', 'Node.js Developer', 'Java Developer'],
    baseSalary: 36000,
    skills: [
      ['Java', 0.5], ['Spring Boot', 0.45], ['Node.js', 0.35], ['NestJS', 0.12], ['.NET', 0.12], ['Python', 0.2], ['SQL', 0.75],
      ['PostgreSQL', 0.35], ['Oracle', 0.15], ['MySQL', 0.15], ['MongoDB', 0.12], ['Redis', 0.12], ['Docker', 0.55],
      ['Kubernetes', 0.25], ['Git', 0.8], ['CI/CD', 0.45], ['Jenkins', 0.2], ['AWS', 0.35], ['Azure', 0.2], ['Terraform', 0.1],
      ['APIs REST', 0.8], ['microservicios', 0.4], ['Kafka', 0.15], ['RabbitMQ', 0.1], ['JUnit', 0.3], ['Scrum', 0.3],
    ],
  },
  bi: {
    titles: ['BI Developer', 'Analista de Datos', 'Business Intelligence Developer', 'Data Analyst'],
    baseSalary: 33000,
    skills: [
      ['SQL', 0.95], ['Power BI', 0.6], ['Tableau', 0.2], ['ETL', 0.45], ['Data Warehouse', 0.35], ['Python', 0.4],
      ['PostgreSQL', 0.2], ['Oracle', 0.2], ['SQL Server', 0.3], ['Azure', 0.3], ['AWS', 0.15], ['Git', 0.4],
      ['dashboards', 0.7], ['KPIs', 0.5], ['Scrum', 0.2],
    ],
  },
  software: {
    titles: ['Software Engineer', 'Ingeniero de Software', 'Software Developer'],
    baseSalary: 37000,
    skills: [
      ['Java', 0.4], ['Spring Boot', 0.3], ['TypeScript', 0.35], ['Angular', 0.25], ['React', 0.2], ['Node.js', 0.25], ['Python', 0.2],
      ['SQL', 0.6], ['PostgreSQL', 0.25], ['Docker', 0.5], ['Kubernetes', 0.2], ['Git', 0.85], ['CI/CD', 0.5], ['AWS', 0.35],
      ['Azure', 0.2], ['APIs REST', 0.65], ['microservicios', 0.35], ['Terraform', 0.1], ['JUnit', 0.2], ['Jest', 0.15], ['Agile', 0.4],
    ],
  },
};

const ROLE_WEIGHTS: [RoleKey, number][] = [['fullstack', 0.32], ['backend', 0.22], ['frontend', 0.2], ['software', 0.14], ['bi', 0.12]];
const CITIES: [string, number][] = [['Madrid', 0.4], ['Barcelona', 0.22], ['Valencia', 0.08], ['Sevilla', 0.06], ['Málaga', 0.06], ['Bilbao', 0.06], ['Remoto (España)', 0.12]];
const COMPANIES = [
  'Aurora Systems', 'Brisa Digital', 'Cobalto Tech', 'Delta Consulting', 'Eclipse Software', 'Faro Labs', 'Gamma Soluciones',
  'Horizonte IT', 'Índigo Data', 'Júpiter Apps', 'Kilo Consulting', 'Lumen Cloud', 'Meridian Banking Tech', 'Nube Norte',
  'Orbita Retail Tech', 'Pixel Forge', 'Quanta Health', 'Rio Analytics', 'Sierra Digital', 'Tramontana Software',
];
const SENIORITY: [string, number][] = [['junior', 0.2], ['mid', 0.5], ['senior', 0.3]];
const SENIORITY_FACTOR: Record<string, number> = { junior: 0.72, mid: 1, senior: 1.3, lead: 1.5 };
const WORK_MODE_TEXT: [string, number][] = [['Modalidad híbrida', 0.4], ['100% remoto', 0.25], ['Presencial', 0.2], ['', 0.15]];

/** Small deterministic PRNG (mulberry32) so the demo data is reproducible. */
function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rand: () => number, options: [T, number][]): T {
  const total = options.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [value, weight] of options) {
    r -= weight;
    if (r <= 0) return value;
  }
  return options[options.length - 1][0];
}

export interface DemoPosting {
  title: string;
  company: string;
  city: string;
  description: string;
  role: string;
  workMode: string;
  seniority: string;
  salaryMin: number | null;
  salaryMax: number | null;
  skills: string[];
  postedAt: string;
  source: 'demo';
}

export function generateDemoPostings(count = 400, seed = 2026, today = new Date('2026-12-13')): DemoPosting[] {
  const rand = () => next();
  const next = prng(seed);
  const result: DemoPosting[] = [];

  for (let i = 0; i < count; i++) {
    const roleKey = pick(rand, ROLE_WEIGHTS);
    const template = TEMPLATES[roleKey];
    const level = pick(rand, SENIORITY);
    const levelLabel = level === 'junior' ? 'Junior ' : level === 'senior' ? 'Senior ' : '';
    const title = `${levelLabel}${template.titles[Math.floor(rand() * template.titles.length)]}`;
    const city = pick(rand, CITIES);
    const company = COMPANIES[Math.floor(rand() * COMPANIES.length)];
    const modeText = pick(rand, WORK_MODE_TEXT);

    let chosen = template.skills.filter(([, p]) => rand() < p).map(([s]) => s);
    if (chosen.length < 3) chosen = template.skills.slice(0, 3).map(([s]) => s);

    const description =
      `${company} busca ${title} para incorporarse a nuestro equipo en ${city}. ` +
      `Requisitos: experiencia con ${chosen.join(', ')}. ${modeText ? modeText + '. ' : ''}` +
      `Ofrecemos contrato indefinido y plan de formación.`;

    const hasSalary = rand() < 0.6;
    const factor = SENIORITY_FACTOR[level];
    const mid = template.baseSalary * factor * (0.9 + rand() * 0.25);
    const salaryMin = hasSalary ? Math.round(mid / 1000) * 1000 : null;
    const salaryMax = hasSalary ? Math.round((mid * 1.18) / 1000) * 1000 : null;

    const daysAgo = Math.floor(rand() * 330);
    const posted = new Date(today.getTime() - daysAgo * 86_400_000).toISOString().slice(0, 10);

    result.push({
      title,
      company,
      city,
      description,
      role: inferRole(title),
      workMode: inferWorkMode(description),
      seniority: inferSeniority(title),
      salaryMin,
      salaryMax,
      skills: extractSkills(description),
      postedAt: posted,
      source: 'demo',
    });
  }
  return result;
}
