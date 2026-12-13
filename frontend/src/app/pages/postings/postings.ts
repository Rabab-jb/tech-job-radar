import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { NewPosting, Page, Posting, ROLE_LABELS, WORK_MODE_LABELS } from '../../core/models';

@Component({
  selector: 'app-postings',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './postings.html',
  styleUrl: './postings.scss',
})
export class PostingsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  protected readonly roleLabels = ROLE_LABELS;
  protected readonly modeLabels = WORK_MODE_LABELS;
  protected readonly result = signal<Page<Posting> | null>(null);
  protected readonly query = signal('');
  protected readonly page = signal(1);
  protected readonly message = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly pageSize = 12;

  protected readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    company: ['', Validators.required],
    city: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(20)]],
    salaryMin: [null as number | null],
    salaryMax: [null as number | null],
  });

  ngOnInit(): void {
    this.load();
  }

  protected search(value: string): void {
    this.query.set(value.trim());
    this.page.set(1);
    this.load();
  }

  protected go(delta: number): void {
    this.page.update((p) => p + delta);
    this.load();
  }

  protected totalPages(): number {
    const total = this.result()?.total ?? 0;
    return Math.max(1, Math.ceil(total / this.pageSize));
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { salaryMin, salaryMax, ...rest } = this.form.getRawValue();
    const body: NewPosting = { ...rest };
    if (salaryMin) body.salaryMin = salaryMin;
    if (salaryMax) body.salaryMax = salaryMax;

    this.api.createPosting(body).subscribe({
      next: (created) => {
        this.message.set(`Oferta guardada. Tecnologías detectadas: ${created.skills.join(', ') || 'ninguna'}.`);
        this.error.set(null);
        this.form.reset();
        this.page.set(1);
        this.load();
      },
      error: () => {
        this.error.set('No se pudo guardar la oferta. Revisa los datos.');
        this.message.set(null);
      },
    });
  }

  protected remove(posting: Posting): void {
    this.api.deletePosting(posting.id).subscribe(() => this.load());
  }

  private load(): void {
    this.api
      .postings({ q: this.query(), page: this.page(), pageSize: this.pageSize })
      .subscribe({
        next: (page) => this.result.set(page),
        error: () => this.error.set('No se pudo cargar la lista de ofertas.'),
      });
  }
}
