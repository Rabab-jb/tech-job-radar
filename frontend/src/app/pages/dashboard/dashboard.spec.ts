import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard';

const summary = { total: 200, remote: 50, hybrid: 100, onsite: 50, withSalary: 120, demo: 200, avgSalary: 41000, cities: [{ city: 'Madrid', count: 90 }] };
const skills = [
  { skill: 'Angular', category: 'Frontend', count: 120, share: 60 },
  { skill: 'Java', category: 'Backend', count: 80, share: 40 },
];

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let http: HttpTestingController;
  const el = () => fixture.nativeElement as HTMLElement;

  function flushInitialLoad(): void {
    http.expectOne((r) => r.url === '/api/analytics/summary').flush(summary);
    http.expectOne((r) => r.url === '/api/analytics/top-skills').flush(skills);
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('loads the summary and the ranking on start', () => {
    flushInitialLoad();
    expect(el().querySelectorAll('.cards .card').length).toBe(4);
    expect(el().querySelector('.cards')?.textContent).toContain('200');
    expect(el().querySelectorAll('app-bar-list')[0].textContent).toContain('Angular');
  });

  it('warns that the data is synthetic when demo postings are present', () => {
    flushInitialLoad();
    expect(el().querySelector('.notice')?.textContent).toContain('datos sintéticos');
  });

  it('reloads with the chosen filter', () => {
    flushInitialLoad();
    const role = el().querySelector<HTMLSelectElement>('.filters select')!;
    role.value = 'frontend';
    role.dispatchEvent(new Event('change'));
    const req: TestRequest = http.expectOne((r) => r.url === '/api/analytics/summary');
    expect(req.request.params.get('role')).toBe('frontend');
    req.flush(summary);
    http.expectOne((r) => r.url === '/api/analytics/top-skills' && r.params.get('role') === 'frontend').flush(skills);
  });

  it('shows co-occurring skills and trend when a skill is selected', () => {
    flushInitialLoad();
    el().querySelector<HTMLButtonElement>('.row')!.click();
    http.expectOne((r) => r.url === '/api/analytics/cooccurrence' && r.params.get('skill') === 'Angular')
      .flush([{ skill: 'TypeScript', category: 'Frontend', count: 90, share: 75 }]);
    http.expectOne((r) => r.url === '/api/analytics/monthly-demand').flush([{ month: '2026-10', count: 4 }, { month: '2026-11', count: 7 }]);
    fixture.detectChanges();
    expect(el().querySelector('#detail-title')?.textContent).toContain('Angular');
    expect(el().textContent).toContain('TypeScript');
    expect(el().querySelectorAll('app-sparkline circle').length).toBe(2);
  });

  it('shows an error when the API is unreachable', () => {
    http.expectOne((r) => r.url === '/api/analytics/summary').error(new ProgressEvent('error'));
    http.match((r) => r.url === '/api/analytics/top-skills');
    fixture.detectChanges();
    expect(el().querySelector('.error')?.textContent).toContain('API');
  });
});
