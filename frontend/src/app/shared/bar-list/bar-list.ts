import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

export interface BarItem {
  label: string;
  /** Value shown at the end of the bar, e.g. "42%". */
  display: string;
  /** Bar length as a percentage of the available width (0-100). */
  percent: number;
  hint?: string;
}

@Component({
  selector: 'app-bar-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="bars" role="list">
      @for (item of normalised(); track item.label) {
        <li>
          <button
            type="button"
            class="row"
            [class.selected]="item.label === selected()"
            [title]="item.hint ?? ''"
            (click)="pick.emit(item.label)"
          >
            <span class="label">{{ item.label }}</span>
            <span class="track"><span class="fill" [style.width.%]="item.width"></span></span>
            <span class="value">{{ item.display }}</span>
          </button>
        </li>
      } @empty {
        <li class="empty">Sin datos para estos filtros.</li>
      }
    </ul>
  `,
  styles: `
    .bars { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
    .row { display: grid; grid-template-columns: 11rem 1fr 3.6rem; gap: .75rem; align-items: center; width: 100%;
      background: none; border: 0; border-radius: 6px; padding: .35rem .5rem; color: inherit; font: inherit; cursor: pointer; text-align: left; }
    .row:hover, .row.selected { background: var(--surface-2); }
    .row:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
    .label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .track { height: .6rem; background: var(--surface-2); border-radius: 99px; overflow: hidden; }
    .row.selected .track, .row:hover .track { background: var(--surface-3); }
    .fill { display: block; height: 100%; background: var(--accent); border-radius: 99px; }
    .value { text-align: right; font-variant-numeric: tabular-nums; color: var(--muted); }
    .empty { color: var(--muted); padding: .5rem; }
  `,
})
export class BarListComponent {
  readonly items = input.required<BarItem[]>();
  readonly selected = input<string | null>(null);
  readonly pick = output<string>();

  protected readonly normalised = computed(() => {
    const max = Math.max(0, ...this.items().map((i) => i.percent));
    // Scale to the longest bar so small differences stay readable.
    return this.items().map((i) => ({ ...i, width: max > 0 ? (i.percent / max) * 100 : 0 }));
  });
}
