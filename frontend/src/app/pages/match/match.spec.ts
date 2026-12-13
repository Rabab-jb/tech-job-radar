import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatchComponent } from './match';

const catalog = [
  { name: 'Angular', category: 'Frontend' },
  { name: 'TypeScript', category: 'Frontend' },
  { name: 'Java', category: 'Backend' },
];

describe('MatchComponent', () => {
  let fixture: ComponentFixture<MatchComponent>;
  let http: HttpTestingController;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MatchComponent);
    fixture.detectChanges();
    http.expectOne('/api/analytics/skills').flush(catalog);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('groups the catalogue by category', () => {
    const legends = Array.from(el().querySelectorAll('legend')).map((l) => l.textContent?.trim());
    expect(legends).toEqual(['Frontend', 'Backend']);
    expect(el().querySelectorAll('.skill').length).toBe(3);
  });

  it('asks for at least one skill before analysing', () => {
    el().querySelector<HTMLButtonElement>('button.primary')!.click();
    fixture.detectChanges();
    http.expectNone('/api/analytics/match');
    expect(el().querySelector('.error')?.textContent).toContain('al menos una');
  });

  it('sends the chosen skills and shows the result', () => {
    el().querySelectorAll<HTMLInputElement>('.skill input')[0].click();
    el().querySelectorAll<HTMLInputElement>('.skill input')[2].click();
    fixture.detectChanges();
    expect(el().querySelector('button.primary')?.textContent).toContain('(2)');

    el().querySelector<HTMLButtonElement>('button.primary')!.click();
    const req = http.expectOne('/api/analytics/match');
    expect(req.request.body).toEqual({ skills: ['Angular', 'Java'] });
    req.flush({
      analysedPostings: 50,
      coverage: 64,
      strengths: [{ skill: 'Angular', category: 'Frontend', count: 30, share: 60 }],
      gaps: [{ skill: 'Docker', category: 'DevOps & Cloud', count: 25, share: 50 }],
      bestMatches: [{ id: 3, title: 'Full Stack', company: 'Alfa', city: 'Madrid', matchPercent: 80, missingSkills: ['Docker'] }],
    });
    fixture.detectChanges();
    expect(el().querySelector('h2')?.textContent).toContain('64%');
    expect(el().querySelector('.matches')?.textContent).toContain('Te falta: Docker');
  });

  it('loads the example profile using only skills that exist in the catalogue', () => {
    Array.from(el().querySelectorAll('button')).find((b) => b.textContent?.includes('ejemplo'))!.click();
    fixture.detectChanges();
    expect(el().querySelectorAll('.skill.on').length).toBe(3);
  });
});
