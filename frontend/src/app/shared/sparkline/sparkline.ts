import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface SparkPoint {
  x: number;
  y: number;
}

/** Maps values to SVG coordinates inside a width x height box, with the max value at the top. */
export function sparklinePoints(values: number[], width: number, height: number, padding = 4): SparkPoint[] {
  if (values.length === 0) return [];
  const max = Math.max(...values, 1);
  const stepX = values.length > 1 ? (width - padding * 2) / (values.length - 1) : 0;
  return values.map((value, index) => ({
    x: values.length > 1 ? padding + index * stepX : width / 2,
    y: height - padding - (value / max) * (height - padding * 2),
  }));
}

@Component({
  selector: 'app-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (points().length > 0) {
      <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" role="img" [attr.aria-label]="label()">
        <polyline [attr.points]="polyline()" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" />
        @for (p of points(); track $index) {
          <circle [attr.cx]="p.x" [attr.cy]="p.y" r="3" fill="var(--accent)" />
        }
      </svg>
    } @else {
      <p class="empty">Sin datos mensuales.</p>
    }
  `,
  styles: `
    svg { width: 100%; height: auto; display: block; }
    .empty { color: var(--muted); margin: 0; }
  `,
})
export class SparklineComponent {
  readonly values = input.required<number[]>();
  readonly label = input('Evolución mensual');
  protected readonly width = 320;
  protected readonly height = 90;

  protected readonly points = computed(() => sparklinePoints(this.values(), this.width, this.height));
  protected readonly polyline = computed(() => this.points().map((p) => `${p.x},${p.y}`).join(' '));
}
