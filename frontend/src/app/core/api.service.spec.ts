import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiService, toParams } from './api.service';

describe('toParams', () => {
  it('drops empty, null and undefined values', () => {
    const params = toParams({ role: 'fullstack', city: '', workMode: undefined, seniority: null, limit: 15 });
    expect(params.keys().sort()).toEqual(['limit', 'role']);
    expect(params.get('limit')).toBe('15');
  });
});

describe('ApiService', () => {
  let api: ApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests top skills with filters and limit', () => {
    api.topSkills({ role: 'frontend', city: 'Madrid' }, 5).subscribe();
    const req = http.expectOne((r) => r.url === '/api/analytics/top-skills');
    expect(req.request.params.get('role')).toBe('frontend');
    expect(req.request.params.get('city')).toBe('Madrid');
    expect(req.request.params.get('limit')).toBe('5');
    req.flush([]);
  });

  it('does not send empty filters', () => {
    api.summary({}).subscribe();
    const req = http.expectOne((r) => r.url === '/api/analytics/summary');
    expect(req.request.params.keys()).toEqual([]);
    req.flush({});
  });

  it('requests co-occurrence and monthly demand for a skill', () => {
    api.cooccurrence('Angular', { role: 'fullstack' }).subscribe();
    const co = http.expectOne((r) => r.url === '/api/analytics/cooccurrence');
    expect(co.request.params.get('skill')).toBe('Angular');
    co.flush([]);

    api.monthlyDemand('Angular', {}).subscribe();
    http.expectOne((r) => r.url === '/api/analytics/monthly-demand' && r.params.get('skill') === 'Angular').flush([]);
  });

  it('posts the profile for matching, including the role only when given', () => {
    api.match(['Angular']).subscribe();
    const first = http.expectOne('/api/analytics/match');
    expect(first.request.body).toEqual({ skills: ['Angular'] });
    first.flush({});

    api.match(['Angular'], 'backend').subscribe();
    const second = http.expectOne('/api/analytics/match');
    expect(second.request.body).toEqual({ skills: ['Angular'], role: 'backend' });
    second.flush({});
  });

  it('creates and deletes postings', () => {
    const body = { title: 'Dev', company: 'ACME', city: 'Madrid', description: 'Angular y Node.js en equipo ágil' };
    api.createPosting(body).subscribe();
    const create = http.expectOne('/api/postings');
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual(body);
    create.flush({});

    api.deletePosting(7).subscribe();
    const remove = http.expectOne('/api/postings/7');
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null);
  });
});
