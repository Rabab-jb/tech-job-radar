import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import {
  Filters,
  MonthlyDemand,
  ROLE_LABELS,
  Role,
  SENIORITY_LABELS,
  Seniority,
  SkillDemand,
  Summary,
  WORK_MODE_LABELS,
  WorkMode,
} from '../../core/models';
import { BarItem, BarListComponent } from '../../shared/bar-list/bar-list';
import { SparklineComponent } from '../../shared/sparkline/sparkline';

@Component({
  selector: 'app-dashboard',
  imports: [BarListComponent, SparklineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);

  protected readonly roles = Object.entries(ROLE_LABELS) as [Role, string][];
  protected readonly workModes = Object.entries(WORK_MODE_LABELS) as [WorkMode, string][];
  protected readonly seniorities = Object.entries(SENIORITY_LABELS) as [Seniority, string][];

  protected readonly filters = signal<Filters>({});
  protected readonly summary = signal<Summary | null>(null);
  protected readonly cityOptions = signal<string[]>([]);
  protected readonly skills = signal<SkillDemand[]>([]);
  protected readonly selected = signal<string | null>(null);
  protected readonly related = signal<SkillDemand[]>([]);
  protected readonly trend = signal<MonthlyDemand[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  protected setFilter<K extends keyof Filters>(key: K, value: string): void {
    this.filters.update((current) => {
      const next = { ...current };
      if (value) next[key] = value as Filters[K];
      else delete next[key];
      return next;
    });
    this.selected.set(null);
    this.load();
  }

  protected select(skill: string): void {
    if (this.selected() === skill) {
      this.selected.set(null);
      return;
    }
    this.selected.set(skill);
    forkJoin({
      related: this.api.cooccurrence(skill, this.filters()),
      trend: this.api.monthlyDemand(skill, this.filters()),
    }).subscribe({
      next: ({ related, trend }) => {
        this.related.set(related);
        this.trend.set(trend);
      },
      error: () => this.error.set('No se pudo cargar el detalle de la tecnología.'),
    });
  }

  protected trendValues(): number[] {
    return this.trend().map((t) => t.count);
  }

  protected toBars(items: SkillDemand[]): BarItem[] {
    return items.map((i) => ({
      label: i.skill,
      display: `${i.share}%`,
      percent: i.share,
      hint: `${i.count} ofertas${i.category ? ' · ' + i.category : ''}`,
    }));
  }

  protected money(value: number): string {
    return `${new Intl.NumberFormat('es-ES').format(value)} €`;
  }

  protected pct(part: number, total: number): number {
    return total ? Math.round((part / total) * 100) : 0;
  }

  private load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      summary: this.api.summary(this.filters()),
      skills: this.api.topSkills(this.filters(), 15),
    }).subscribe({
      next: ({ summary, skills }) => {
        this.summary.set(summary);
        this.skills.set(skills);
        if (this.cityOptions().length === 0) this.cityOptions.set(summary.cities.map((c) => c.city));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo conectar con la API. ¿Está el backend arrancado?');
        this.loading.set(false);
      },
    });
  }
}
