import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostingsComponent } from './postings';

const page = (items: unknown[] = [], total = items.length) => ({ items, total, page: 1, pageSize: 12 });
const posting = { id: 1, title: 'Full Stack', company: 'Alfa', city: 'Madrid', role: 'fullstack', workMode: 'hybrid', seniority: 'mid', salaryMin: null, salaryMax: null, skills: ['Angular', 'Java'], postedAt: '2026-11-01', source: 'manual' };

describe('PostingsComponent', () => {
  let fixture: ComponentFixture<PostingsComponent>;
  let http: HttpTestingController;
  const el = () => fixture.nativeElement as HTMLElement;
  const flushList = (body = page([posting])) => {
    http.expectOne((r) => r.method === 'GET' && r.url === '/api/postings').flush(body);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PostingsComponent);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('lists postings with their detected skills', () => {
    flushList();
    expect(el().querySelectorAll('tbody tr').length).toBe(1);
    expect(el().querySelector('tbody')?.textContent).toContain('Angular');
    expect(el().textContent).toContain('Página 1 de 1');
  });

  it('shows an empty message', () => {
    flushList(page([]));
    expect(el().querySelector('tbody')?.textContent).toContain('No hay ofertas');
  });

  it('does not submit an invalid form', () => {
    flushList();
    el().querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    http.expectNone((r) => r.method === 'POST');
    expect(el().querySelector('.error')?.textContent).toContain('Completa');
  });

  it('submits a valid posting, reports the detected skills and reloads the list', () => {
    flushList();
    const set = (name: string, value: string) => {
      const field = el().querySelector<HTMLInputElement>(`[formControlName="${name}"]`)!;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    };
    set('title', 'Angular Developer');
    set('company', 'Beta');
    set('city', 'Valencia');
    set('description', 'Buscamos Angular y TypeScript con Git');
    el().querySelector('form')!.dispatchEvent(new Event('submit'));

    const post = http.expectOne((r) => r.method === 'POST');
    expect(post.request.body).toEqual({ title: 'Angular Developer', company: 'Beta', city: 'Valencia', description: 'Buscamos Angular y TypeScript con Git' });
    post.flush({ ...posting, skills: ['Angular', 'TypeScript', 'Git'] });
    fixture.detectChanges();
    expect(el().querySelector('.ok')?.textContent).toContain('Angular, TypeScript, Git');
    flushList();
  });

  it('searches from the first page', () => {
    flushList();
    const input = el().querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'angular';
    input.dispatchEvent(Object.assign(new KeyboardEvent('keydown', { key: 'Enter' })));
    const req = http.expectOne((r) => r.method === 'GET' && r.url === '/api/postings');
    expect(req.request.params.get('q')).toBe('angular');
    expect(req.request.params.get('page')).toBe('1');
    req.flush(page([]));
  });
});
