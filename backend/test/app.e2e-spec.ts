import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/setup-app';

describe('Tech Job Radar API (e2e, real PostgreSQL)', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  const postings = [
    { title: 'Senior Full Stack Developer', company: 'Alfa', city: 'Madrid', postedAt: '2026-10-05', salaryMin: 45000, salaryMax: 55000,
      description: 'Experiencia con Angular, TypeScript, Java, Spring Boot, PostgreSQL y Docker. Modalidad híbrida.' },
    { title: 'Full Stack Developer', company: 'Beta', city: 'Madrid', postedAt: '2026-11-10', salaryMin: 36000, salaryMax: 42000,
      description: 'Buscamos Angular, Node.js, PostgreSQL, Git y CI/CD. 100% remoto en España.' },
    { title: 'Frontend Developer', company: 'Gamma', city: 'Barcelona', postedAt: '2026-11-20',
      description: 'React, TypeScript, Jest y Git. Trabajo presencial en Barcelona.' },
    { title: 'Backend Developer', company: 'Delta', city: 'Madrid', postedAt: '2026-11-25', salaryMin: 40000, salaryMax: 48000,
      description: 'Java, Spring Boot, Oracle, Docker y Kubernetes. Arquitectura de microservicios.' },
  ];

  // DATABASE_URL points to the PostgreSQL instance started in test/global-setup.js
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();

    for (const posting of postings) await http().post('/postings').send(posting).expect(201);
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('postings', () => {
    it('extracts role, seniority, work mode and skills when creating a posting', async () => {
      const { body } = await http().get('/postings').query({ q: 'Alfa' }).expect(200);
      expect(body.total).toBe(1);
      const [alfa] = body.items;
      expect(alfa).toMatchObject({ role: 'fullstack', seniority: 'senior', workMode: 'hybrid', source: 'manual' });
      expect(alfa.skills).toEqual(expect.arrayContaining(['Angular', 'TypeScript', 'Java', 'Spring Boot', 'PostgreSQL', 'Docker']));
    });

    it('rejects invalid payloads and unknown fields', async () => {
      await http().post('/postings').send({ title: 'x' }).expect(400);
      await http().post('/postings').send({ ...postings[0], hacker: true }).expect(400);
    });

    it('filters and paginates', async () => {
      const madrid = await http().get('/postings').query({ city: 'madrid' }).expect(200);
      expect(madrid.body.total).toBe(3);
      const remote = await http().get('/postings').query({ workMode: 'remote' }).expect(200);
      expect(remote.body.items.map((p: { company: string }) => p.company)).toEqual(['Beta']);
      const page = await http().get('/postings').query({ pageSize: 2, page: 2 }).expect(200);
      expect(page.body.items).toHaveLength(2);
      expect(page.body.total).toBe(4);
    });

    it('returns 404 for a missing posting and deletes existing ones', async () => {
      await http().get('/postings/99999').expect(404);
      const created = await http().post('/postings').send({ ...postings[2], company: 'Temporal' }).expect(201);
      await http().delete(`/postings/${created.body.id}`).expect(204);
      await http().get(`/postings/${created.body.id}`).expect(404);
    });
  });

  describe('analytics', () => {
    it('ranks the most requested skills with their share', async () => {
      const { body } = await http().get('/analytics/top-skills').query({ limit: 3 }).expect(200);
      expect(body).toHaveLength(3);
      expect(body[0].count).toBeGreaterThanOrEqual(body[1].count);
      const angular = (await http().get('/analytics/top-skills').query({ limit: 30 })).body.find((s: { skill: string }) => s.skill === 'Angular');
      expect(angular).toMatchObject({ count: 2, share: 50, category: 'Frontend' });
    });

    it('applies filters to top skills', async () => {
      const { body } = await http().get('/analytics/top-skills').query({ role: 'backend' }).expect(200);
      expect(body.map((s: { skill: string }) => s.skill)).toEqual(expect.arrayContaining(['Java', 'Kubernetes']));
      expect(body.map((s: { skill: string }) => s.skill)).not.toContain('Angular');
    });

    it('rejects unknown filter values', async () => {
      await http().get('/analytics/top-skills').query({ role: 'astronaut' }).expect(400);
    });

    it('exposes the skill catalogue grouped by category', async () => {
      const { body } = await http().get('/analytics/skills').expect(200);
      expect(body).toEqual(expect.arrayContaining([{ name: 'Angular', category: 'Frontend' }, { name: 'PostgreSQL', category: 'Databases' }]));
    });

    it('summarises the market', async () => {
      const { body } = await http().get('/analytics/summary').expect(200);
      expect(body).toMatchObject({ total: 4, remote: 1, hybrid: 1, onsite: 1, withSalary: 3, demo: 0 });
      expect(body.cities[0]).toEqual({ city: 'Madrid', count: 3 });
    });

    it('finds which skills appear together with Angular', async () => {
      const { body } = await http().get('/analytics/cooccurrence').query({ skill: 'Angular' }).expect(200);
      const postgres = body.find((s: { skill: string }) => s.skill === 'PostgreSQL');
      expect(postgres).toMatchObject({ count: 2, share: 100 });
    });

    it('returns monthly demand for a skill', async () => {
      const { body } = await http().get('/analytics/monthly-demand').query({ skill: 'Angular' }).expect(200);
      expect(body).toEqual([{ month: '2026-10', count: 1 }, { month: '2026-11', count: 1 }]);
    });

    it('computes salary averages by role and seniority', async () => {
      const { body } = await http().get('/analytics/salary-by-role').expect(200);
      const senior = body.find((r: { role: string; seniority: string }) => r.role === 'fullstack' && r.seniority === 'senior');
      expect(senior).toMatchObject({ count: 1, avgMin: 45000, avgMax: 55000 });
    });

    it('matches a profile against the market and lists gaps and best postings', async () => {
      const { body } = await http()
        .post('/analytics/match')
        .send({ skills: ['Angular', 'TypeScript', 'Node.js', 'PostgreSQL', 'Git', 'CI/CD'] })
        .expect(201);
      expect(body.analysedPostings).toBe(4);
      expect(body.strengths.map((s: { skill: string }) => s.skill)).toContain('Angular');
      expect(body.gaps.map((s: { skill: string }) => s.skill)).toContain('Java');
      expect(body.bestMatches[0]).toMatchObject({ company: 'Beta', matchPercent: 100, missingSkills: [] });
      expect(body.coverage).toBeGreaterThan(0);
      expect(body.coverage).toBeLessThan(100);
    });

    it('requires at least one skill to match', async () => {
      await http().post('/analytics/match').send({ skills: [] }).expect(400);
    });
  });
});
