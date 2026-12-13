import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { MatchResult, ROLE_LABELS, Role, SkillCatalogEntry } from '../../core/models';
import { BarItem, BarListComponent } from '../../shared/bar-list/bar-list';

/** Starting point for the example profile button. Edit it to match your own stack. */
export const EXAMPLE_PROFILE = [
  'Angular', 'TypeScript', 'JavaScript', 'Node.js', 'NestJS', 'Java', 'Spring Boot', 'SQL', 'PostgreSQL',
  'Docker', 'Git', 'CI/CD', 'Jenkins', 'AWS', 'REST APIs', 'Microservices', 'Scrum',
];

@Component({
  selector: 'app-match',
  imports: [BarListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './match.html',
  styleUrl: './match.scss',
})
export class MatchComponent implements OnInit {
  private readonly api = inject(ApiService);

  protected readonly roles = Object.entries(ROLE_LABELS) as [Role, string][];
  protected readonly catalog = signal<SkillCatalogEntry[]>([]);
  protected readonly chosen = signal<Set<string>>(new Set());
  protected readonly role = signal<string>('');
  protected readonly result = signal<MatchResult | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly groups = computed(() => {
    const byCategory = new Map<string, SkillCatalogEntry[]>();
    for (const entry of this.catalog()) {
      byCategory.set(entry.category, [...(byCategory.get(entry.category) ?? []), entry]);
    }
    return [...byCategory.entries()].map(([category, skills]) => ({ category, skills }));
  });

  ngOnInit(): void {
    this.api.skillCatalog().subscribe({
      next: (catalog) => this.catalog.set(catalog),
      error: () => this.error.set('No se pudo cargar el catálogo de tecnologías.'),
    });
  }

  protected toggle(skill: string): void {
    this.chosen.update((current) => {
      const next = new Set(current);
      if (next.has(skill)) next.delete(skill);
      else next.add(skill);
      return next;
    });
  }

  protected loadExample(): void {
    const known = new Set(this.catalog().map((c) => c.name));
    this.chosen.set(new Set(EXAMPLE_PROFILE.filter((s) => known.has(s))));
  }

  protected analyse(): void {
    const skills = [...this.chosen()];
    if (skills.length === 0) {
      this.error.set('Elige al menos una tecnología.');
      return;
    }
    this.error.set(null);
    this.api.match(skills, this.role() || undefined).subscribe({
      next: (result) => this.result.set(result),
      error: () => this.error.set('No se pudo calcular la comparación.'),
    });
  }

  protected bars(items: { skill: string; share: number; count: number }[]): BarItem[] {
    return items.map((i) => ({ label: i.skill, display: `${i.share}%`, percent: i.share, hint: `${i.count} ofertas` }));
  }
}
