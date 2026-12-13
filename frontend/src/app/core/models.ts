export type Role = 'fullstack' | 'frontend' | 'backend' | 'bi' | 'software' | 'other';
export type WorkMode = 'remote' | 'hybrid' | 'onsite' | 'unspecified';
export type Seniority = 'junior' | 'mid' | 'senior' | 'lead';

export interface Filters {
  role?: Role;
  city?: string;
  workMode?: WorkMode;
  seniority?: Seniority;
}

export interface SkillDemand {
  skill: string;
  category: string | null;
  count: number;
  share: number;
}

export interface Summary {
  total: number;
  remote: number;
  hybrid: number;
  onsite: number;
  withSalary: number;
  demo: number;
  avgSalary: number | null;
  cities: { city: string; count: number }[];
}

export interface MonthlyDemand {
  month: string;
  count: number;
}

export interface Posting {
  id: number;
  title: string;
  company: string;
  city: string;
  role: Role;
  workMode: WorkMode;
  seniority: Seniority;
  salaryMin: number | null;
  salaryMax: number | null;
  skills: string[];
  postedAt: string;
  source: 'demo' | 'manual';
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface NewPosting {
  title: string;
  company: string;
  city: string;
  description: string;
  salaryMin?: number;
  salaryMax?: number;
}

export interface SkillCatalogEntry {
  name: string;
  category: string;
}

export interface MatchResult {
  analysedPostings: number;
  coverage: number;
  strengths: SkillDemand[];
  gaps: SkillDemand[];
  bestMatches: {
    id: number;
    title: string;
    company: string;
    city: string;
    matchPercent: number;
    missingSkills: string[];
  }[];
}

export const ROLE_LABELS: Record<Role, string> = {
  fullstack: 'Full Stack',
  frontend: 'Frontend',
  backend: 'Backend',
  bi: 'BI / Datos',
  software: 'Software Engineer',
  other: 'Otros',
};

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  remote: 'Remoto',
  hybrid: 'Híbrido',
  onsite: 'Presencial',
  unspecified: 'Sin especificar',
};

export const SENIORITY_LABELS: Record<Seniority, string> = {
  junior: 'Junior',
  mid: 'Mid',
  senior: 'Senior',
  lead: 'Lead',
};
