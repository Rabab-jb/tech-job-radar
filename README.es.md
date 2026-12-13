# Tech Job Radar

[Read in English](README.md)

Aplicación full stack que convierte ofertas de empleo en datos: qué tecnologías se piden más, cuáles aparecen juntas, cómo cambia la demanda en el tiempo y qué parte del mercado cubre el perfil de un candidato.

Es un proyecto de portfolio que combina **desarrollo full stack** (Angular + NestJS + PostgreSQL) con **análisis de datos** (agregaciones SQL, extracción de tecnologías del texto y análisis de huecos del perfil).

![Panel de mercado](docs/dashboard.png)

> **Sobre los datos.** La aplicación incluye 400 ofertas **sintéticas** de demostración para funcionar nada más arrancar. Las frecuencias de tecnologías son supuestos ilustrativos, no estadísticas reales del mercado, y la interfaz lo indica. Para analizar el mercado real, pega ofertas reales en la pestaña *Ofertas* (o usa `POST /postings`).

## Qué hace

- **Mercado:** ranking de tecnologías más pedidas, con filtros por rol, ciudad, modalidad y nivel.
- **Detalle de tecnología:** al pulsar una, muestra con qué otras se pide y su demanda mensual.
- **Importar ofertas:** pegas el texto de una oferta y la API detecta tecnologías, rol, nivel y modalidad.
- **Mi perfil frente al mercado:** eliges las tecnologías que dominas y obtienes tu cobertura de la demanda, tus mayores huecos y las ofertas que mejor encajan.

![Perfil frente al mercado](docs/profile-match.png)

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | Angular 20 (componentes standalone, signals, formularios reactivos, rutas lazy), SCSS, sin librería de UI |
| Backend | NestJS 11, TypeORM, class-validator, Swagger (`/docs`) |
| Base de datos | PostgreSQL 16 (columnas array, agregaciones con `unnest`, conteos filtrados) |
| Tests | Jest + supertest (unitarios y e2e sobre un PostgreSQL real), Jasmine + Karma (frontend) |
| DevOps | Docker, docker-compose, nginx, GitHub Actions |

## Cómo ejecutarlo

### Con Docker

```bash
docker compose up --build
docker compose run --rm backend node dist/seed/seed.js   # carga los datos de demo
```

Abre http://localhost:8080. Documentación de la API en http://localhost:3000/docs.

### En local

Necesitas Node 22 y una base PostgreSQL (`docker compose up db` levanta una).

```bash
# backend
cd backend && npm ci
export DATABASE_URL=postgres://radar:radar@localhost:5432/radar
npm run seed          # datos de demo (opcional)
npm run start:dev     # http://localhost:3000

# frontend (en otra terminal)
cd frontend && npm ci
npm start             # http://localhost:4200, con proxy de /api al backend
```

## Despliegue

Consulta [DEPLOY.md](DEPLOY.md) para una configuración gratuita: Neon para PostgreSQL y un único servicio web en Render que sirve la API y la aplicación Angular (`Dockerfile`, `render.yaml`). Con `STATIC_DIR` la API sirve el frontend compilado y con `SEED_ON_START=true` carga los datos de demostración sintéticos en una base de datos vacía.

## Tests

```bash
cd backend && npm test && npm run test:e2e   # 20 unitarios + 14 e2e
cd frontend && npm run test:ci               # 31 tests de componentes y servicios
```

Los tests e2e arrancan un **PostgreSQL real** con el paquete `embedded-postgres` (sin Docker), así que las consultas SQL se prueban de verdad y no con mocks. PostgreSQL no se ejecuta como root: lanza los e2e con un usuario normal.

## Decisiones de diseño

- **Extracción de tecnologías sin ML.** Un diccionario de unas 60 tecnologías con alias (inglés y español) y reglas de límite de palabra: `java` no coincide con `javascript`, `sql` no coincide con `postgresql`, y se manejan `C#`, `.NET`, `Node.js` y `CI/CD`. Es simple, determinista y está cubierto con tests.
- **Analítica en SQL.** Rankings, coocurrencias y tendencias usan `unnest` sobre una columna `text[]` con consultas parametrizadas. Los filtros nunca se concatenan en el SQL.
- **Datos de demo honestos.** Las filas sintéticas llevan `source = 'demo'` y el panel indica cuántas de las ofertas mostradas lo son.
- **Validación en la entrada.** DTOs con `whitelist` y `forbidNonWhitelisted`; los valores de filtro desconocidos devuelven `400`.
- **Frontend sin dependencias pesadas.** Las barras y el gráfico de línea son componentes pequeños con tests, en lugar de una librería de gráficos.

## Limitaciones y siguientes pasos

- `synchronize: true` facilita la demo. En producción habría que usar migraciones.
- No hay autenticación: las ofertas son compartidas.
- Las ofertas se importan a mano a propósito: hacer scraping de portales suele incumplir sus condiciones de uso.
- El diccionario de tecnologías es manual y podría ampliarse o sustituirse por un extractor basado en embeddings.

## Licencia

MIT
