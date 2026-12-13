import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsFilterDto } from '../postings/dto/query-postings.dto';
import { JobPosting } from '../postings/job-posting.entity';
import { categoryOf } from '../skills/skill-dictionary';

export interface SkillDemand {
  skill: string;
  category: string | null;
  count: number;
  share: number;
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

@Injectable()
export class AnalyticsService {
  constructor(@InjectRepository(JobPosting) private readonly repo: Repository<JobPosting>) {}

  /** Builds a parameterised WHERE clause from the optional filters. Never concatenates user input. */
  private where(filter: AnalyticsFilterDto, alias = 'p'): { sql: string; params: unknown[] } {
    const clauses: string[] = [];
    const params: unknown[] = [];
    const add = (column: string, value: string | undefined, lower = false) => {
      if (!value) return;
      params.push(lower ? value.toLowerCase() : value);
      clauses.push(lower ? `LOWER(${alias}."${column}") = $${params.length}` : `${alias}."${column}" = $${params.length}`);
    };
    add('role', filter.role);
    add('city', filter.city, true);
    add('workMode', filter.workMode);
    add('seniority', filter.seniority);
    return { sql: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params };
  }

  async summary(filter: AnalyticsFilterDto) {
    const { sql, params } = this.where(filter);
    const [row] = await this.repo.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE p."workMode" = 'remote')::int AS remote,
              COUNT(*) FILTER (WHERE p."workMode" = 'hybrid')::int AS hybrid,
              COUNT(*) FILTER (WHERE p."workMode" = 'onsite')::int AS onsite,
              COUNT(p."salaryMin")::int AS "withSalary",
              COUNT(*) FILTER (WHERE p.source = 'demo')::int AS demo,
              ROUND(AVG((p."salaryMin" + COALESCE(p."salaryMax", p."salaryMin")) / 2.0))::int AS "avgSalary"
         FROM job_postings p ${sql}`,
      params,
    );
    const cities = await this.repo.query(
      `SELECT p.city, COUNT(*)::int AS count FROM job_postings p ${sql}
        GROUP BY p.city ORDER BY count DESC, p.city LIMIT 8`,
      params,
    );
    return { ...row, cities };
  }

  async topSkills(filter: AnalyticsFilterDto, limit = 15): Promise<SkillDemand[]> {
    const { sql, params } = this.where(filter);
    const [{ total }] = await this.repo.query(`SELECT COUNT(*)::int AS total FROM job_postings p ${sql}`, params);
    if (!total) return [];
    const rows: { skill: string; count: number }[] = await this.repo.query(
      `SELECT s AS skill, COUNT(*)::int AS count
         FROM job_postings p, unnest(p.skills) AS s ${sql}
        GROUP BY s ORDER BY count DESC, s LIMIT ${Math.min(Math.max(limit, 1), 60)}`,
      params,
    );
    return rows.map((r) => ({
      skill: r.skill,
      category: categoryOf(r.skill) ?? null,
      count: r.count,
      share: Math.round((r.count / total) * 1000) / 10,
    }));
  }

  /** Which other skills show up in postings that ask for the given skill. */
  async cooccurrence(skill: string, filter: AnalyticsFilterDto, limit = 10): Promise<SkillDemand[]> {
    const { sql, params } = this.where(filter);
    params.push(skill);
    const skillParam = `$${params.length}`;
    const condition = sql ? `${sql} AND ${skillParam} = ANY(p.skills)` : `WHERE ${skillParam} = ANY(p.skills)`;
    const [{ total }] = await this.repo.query(`SELECT COUNT(*)::int AS total FROM job_postings p ${condition}`, params);
    if (!total) return [];
    const rows: { skill: string; count: number }[] = await this.repo.query(
      `SELECT s AS skill, COUNT(*)::int AS count
         FROM job_postings p, unnest(p.skills) AS s ${condition} AND s <> ${skillParam}
        GROUP BY s ORDER BY count DESC, s LIMIT ${Math.min(Math.max(limit, 1), 40)}`,
      params,
    );
    return rows.map((r) => ({
      skill: r.skill,
      category: categoryOf(r.skill) ?? null,
      count: r.count,
      share: Math.round((r.count / total) * 1000) / 10,
    }));
  }

  /** Number of postings per month that mention the skill, to see demand over time. */
  async monthlyDemand(skill: string, filter: AnalyticsFilterDto) {
    const { sql, params } = this.where(filter);
    params.push(skill);
    const skillParam = `$${params.length}`;
    const condition = sql ? `${sql} AND ${skillParam} = ANY(p.skills)` : `WHERE ${skillParam} = ANY(p.skills)`;
    return this.repo.query(
      `SELECT to_char(date_trunc('month', p."postedAt"), 'YYYY-MM') AS month, COUNT(*)::int AS count
         FROM job_postings p ${condition} GROUP BY 1 ORDER BY 1`,
      params,
    );
  }

  async salaryByRole(filter: AnalyticsFilterDto) {
    const { sql, params } = this.where(filter);
    const condition = sql ? `${sql} AND p."salaryMin" IS NOT NULL` : 'WHERE p."salaryMin" IS NOT NULL';
    return this.repo.query(
      `SELECT p.role, p.seniority, COUNT(*)::int AS count,
              ROUND(AVG(p."salaryMin"))::int AS "avgMin",
              ROUND(AVG(COALESCE(p."salaryMax", p."salaryMin")))::int AS "avgMax"
         FROM job_postings p ${condition}
        GROUP BY p.role, p.seniority ORDER BY p.role, p.seniority`,
      params,
    );
  }

  /**
   * Compares a candidate's skills with what the (optionally filtered) market asks for:
   * which in-demand skills they already have, which are missing, and which postings fit best.
   */
  async match(skills: string[], filter: AnalyticsFilterDto): Promise<MatchResult> {
    const own = new Set(skills.map((s) => s.trim().toLowerCase()).filter(Boolean));
    const demand = await this.topSkills(filter, 25);
    const strengths = demand.filter((d) => own.has(d.skill.toLowerCase()));
    const gaps = demand.filter((d) => !own.has(d.skill.toLowerCase()));

    const weight = (list: SkillDemand[]) => list.reduce((sum, d) => sum + d.count, 0);
    const totalWeight = weight(demand);
    const coverage = totalWeight ? Math.round((weight(strengths) / totalWeight) * 100) : 0;

    const { sql, params } = this.where(filter);
    const rows: Pick<JobPosting, 'id' | 'title' | 'company' | 'city' | 'skills'>[] = await this.repo.query(
      `SELECT p.id, p.title, p.company, p.city, p.skills FROM job_postings p ${sql}`,
      params,
    );
    const bestMatches = rows
      .filter((r) => r.skills.length > 0)
      .map((r) => {
        const missing = r.skills.filter((s) => !own.has(s.toLowerCase()));
        return {
          id: r.id,
          title: r.title,
          company: r.company,
          city: r.city,
          matchPercent: Math.round(((r.skills.length - missing.length) / r.skills.length) * 100),
          missingSkills: missing,
        };
      })
      .sort((a, b) => b.matchPercent - a.matchPercent || a.missingSkills.length - b.missingSkills.length || a.id - b.id)
      .slice(0, 10);

    return { analysedPostings: rows.length, coverage, strengths, gaps: gaps.slice(0, 10), bestMatches };
  }
}
