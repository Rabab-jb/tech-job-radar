import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Filters,
  MatchResult,
  MonthlyDemand,
  NewPosting,
  Page,
  Posting,
  SkillCatalogEntry,
  SkillDemand,
  Summary,
} from './models';

/** Builds query params, dropping empty values so the API never receives `role=`. */
export function toParams(values: Record<string, string | number | undefined | null>): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && value !== '') {
      params = params.set(key, String(value));
    }
  }
  return params;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api';

  summary(filters: Filters): Observable<Summary> {
    return this.http.get<Summary>(`${this.base}/analytics/summary`, { params: toParams({ ...filters }) });
  }

  topSkills(filters: Filters, limit = 15): Observable<SkillDemand[]> {
    return this.http.get<SkillDemand[]>(`${this.base}/analytics/top-skills`, {
      params: toParams({ ...filters, limit }),
    });
  }

  cooccurrence(skill: string, filters: Filters): Observable<SkillDemand[]> {
    return this.http.get<SkillDemand[]>(`${this.base}/analytics/cooccurrence`, {
      params: toParams({ ...filters, skill }),
    });
  }

  monthlyDemand(skill: string, filters: Filters): Observable<MonthlyDemand[]> {
    return this.http.get<MonthlyDemand[]>(`${this.base}/analytics/monthly-demand`, {
      params: toParams({ ...filters, skill }),
    });
  }

  skillCatalog(): Observable<SkillCatalogEntry[]> {
    return this.http.get<SkillCatalogEntry[]>(`${this.base}/analytics/skills`);
  }

  match(skills: string[], role?: string): Observable<MatchResult> {
    return this.http.post<MatchResult>(`${this.base}/analytics/match`, role ? { skills, role } : { skills });
  }

  postings(query: Filters & { q?: string; page?: number; pageSize?: number }): Observable<Page<Posting>> {
    return this.http.get<Page<Posting>>(`${this.base}/postings`, { params: toParams({ ...query }) });
  }

  createPosting(posting: NewPosting): Observable<Posting> {
    return this.http.post<Posting>(`${this.base}/postings`, posting);
  }

  deletePosting(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/postings/${id}`);
  }
}
