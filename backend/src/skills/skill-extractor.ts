import { SKILLS } from './skill-dictionary';

export type Role = 'fullstack' | 'frontend' | 'backend' | 'bi' | 'software' | 'other';
export type WorkMode = 'remote' | 'hybrid' | 'onsite' | 'unspecified';
export type Seniority = 'junior' | 'mid' | 'senior' | 'lead';

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/**
 * A skill alias only matches when it is not glued to other word characters, so that
 * "java" does not match "javascript" and "go" does not match "google".
 * "+", "#" and "." are treated as part of a token (C#, C++, Node.js).
 */
const compiled = SKILLS.map((skill) => ({
  name: skill.name,
  matchers: skill.aliases.map(
    (alias) => new RegExp(`(?<![\\p{L}\\p{N}_+#.])${escapeRegex(alias)}(?![\\p{L}\\p{N}_+#]|\\.[\\p{L}\\p{N}])`, 'iu'),
  ),
}));

export function extractSkills(text: string): string[] {
  if (!text) return [];
  const found = compiled
    .filter(({ matchers }) => matchers.some((matcher) => matcher.test(text)))
    .map(({ name }) => name);
  return found;
}

export function inferRole(title: string): Role {
  const t = title.toLowerCase();
  if (/full[\s-]?stack/.test(t)) return 'fullstack';
  if (/front[\s-]?end/.test(t) || /\b(angular|react|vue)\b/.test(t)) return 'frontend';
  if (/back[\s-]?end/.test(t) || /\b(java|node|\.net|python|php)\b/.test(t)) return 'backend';
  if (/\bbi\b|business intelligence|data analyst|analista de datos|power bi/.test(t)) return 'bi';
  if (/software|developer|desarrollador|programador|ingenier/.test(t)) return 'software';
  return 'other';
}

export function inferWorkMode(text: string): WorkMode {
  const t = text.toLowerCase();
  if (/h[ií]brid[oa]|hybrid/.test(t)) return 'hybrid';
  if (/100\s?%\s?remot|full(y)? remote|totalmente remot|remote|remot[oa]|teletrabajo/.test(t)) return 'remote';
  if (/presencial|on-?site|in[-\s]office/.test(t)) return 'onsite';
  return 'unspecified';
}

export function inferSeniority(text: string): Seniority {
  const t = text.toLowerCase();
  if (/\b(lead|tech lead|líder|principal|arquitect)/.test(t)) return 'lead';
  if (/\b(senior|sr\.?)\b|sénior/.test(t)) return 'senior';
  if (/\b(junior|jr\.?|trainee|becari)/.test(t)) return 'junior';
  return 'mid';
}
