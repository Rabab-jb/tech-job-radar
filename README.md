# Tech Job Radar

[Leer en español](README.es.md)

A full stack app that turns job postings into data: which technologies are most requested, which ones appear together, how demand changes over time, and how well a candidate's skills cover the market.

Built as a portfolio project to combine **full stack development** (Angular + NestJS + PostgreSQL) with **data analysis** (SQL aggregations, a text-mining pipeline and a profile-gap analysis).

![Market dashboard](docs/dashboard.png)

> **About the data.** The app ships with 400 **synthetic** demo postings so it works out of the box. Their skill frequencies are illustrative assumptions, not real market statistics, and the UI says so. To analyse the real market, paste real postings in the *Ofertas* tab (or `POST /postings`).

## What it does

- **Market view**: ranking of the most requested technologies with filters by role, city, work mode and seniority.
- **Skill detail**: click a technology to see which other technologies are requested alongside it and its monthly demand.
- **Posting import**: paste the text of a job ad; the API detects skills, role, seniority and work mode.
- **Profile vs. market**: pick the technologies you know and get your demand coverage, your biggest gaps and the postings that fit you best.

![Profile vs. market](docs/profile-match.png)

## Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 20 (standalone components, signals, reactive forms, lazy routes), SCSS, no UI library |
| Backend | NestJS 11, TypeORM, class-validator, Swagger (`/docs`) |
| Database | PostgreSQL 16 (array columns, `unnest` aggregations, filtered counts) |
| Tests | Jest + supertest (unit and e2e on a real PostgreSQL), Jasmine + Karma (frontend) |
| DevOps | Docker, docker-compose, nginx, GitHub Actions |

## Run it

### With Docker

```bash
docker compose up --build
docker compose run --rm backend node dist/seed/seed.js   # load the demo data
```

Open http://localhost:8080. API docs at http://localhost:3000/docs.

### Locally

Requires Node 22 and a PostgreSQL database (`docker compose up db` starts one).

```bash
# backend
cd backend && npm ci
export DATABASE_URL=postgres://radar:radar@localhost:5432/radar
npm run seed          # optional demo data
npm run start:dev     # http://localhost:3000

# frontend (in another terminal)
cd frontend && npm ci
npm start             # http://localhost:4200, proxies /api to the backend
```

## Deploy

See [DEPLOY.md](DEPLOY.md) (in Spanish) for a free setup: Neon for PostgreSQL and a single Render web service that serves both the API and the Angular app (`Dockerfile`, `render.yaml`). Set `STATIC_DIR` to serve the built frontend from the API process and `SEED_ON_START=true` to fill an empty database with the synthetic demo data.

## Tests

```bash
cd backend && npm test && npm run test:e2e   # 20 unit + 14 e2e tests
cd frontend && npm run test:ci               # 31 component and service tests
```

The e2e suite starts a **real PostgreSQL** with the `embedded-postgres` package (no Docker or service container needed), so the SQL queries are tested for real, not mocked. PostgreSQL refuses to run as root, so run the e2e tests as a regular user.

## API

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/postings` | Create a posting; skills, role, seniority and work mode are extracted from the text |
| `GET` | `/postings` | List with filters (`role`, `city`, `workMode`, `seniority`), search (`q`) and pagination |
| `GET` `DELETE` | `/postings/:id` | Read or delete one posting |
| `GET` | `/analytics/summary` | Totals, work mode split, average salary, top cities |
| `GET` | `/analytics/top-skills` | Most requested skills with count and share |
| `GET` | `/analytics/cooccurrence?skill=` | Skills requested together with a given skill |
| `GET` | `/analytics/monthly-demand?skill=` | Postings per month mentioning a skill |
| `GET` | `/analytics/salary-by-role` | Average salary range by role and seniority |
| `POST` | `/analytics/match` | Coverage, gaps and best postings for a list of skills |
| `GET` | `/analytics/skills` | Skill catalogue (name and category) |

## Design decisions

- **Skill extraction without ML.** A dictionary of ~60 skills with aliases (English and Spanish) and word-boundary rules, so `java` does not match `javascript`, `sql` does not match `postgresql`, and `C#`, `.NET`, `Node.js` and `CI/CD` are handled. Simple, deterministic and fully unit-tested.
- **Analytics in SQL, not in application code.** Rankings, co-occurrence and trends use `unnest` over a `text[]` column with parameterised queries. Filters are never concatenated into the SQL.
- **Honest demo data.** Synthetic rows carry `source = 'demo'`; the dashboard shows how many of the postings in view are synthetic.
- **Validation at the edge.** DTOs with `whitelist` and `forbidNonWhitelisted`; unknown filter values return `400`.
- **Frontend without heavy dependencies.** Bars and sparkline are small tested components instead of a charting library.

## Known limitations and next steps

- Schema sync (`synchronize: true`) keeps the demo easy to run. A production setup should use migrations.
- No authentication: postings are shared. Per-user data would need auth.
- Postings are imported by hand on purpose: scraping job boards usually breaks their terms of use.
- The skill dictionary is manual. It could be extended or replaced with an embedding-based extractor.

## License

MIT
