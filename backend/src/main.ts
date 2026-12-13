import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { seedIfEmpty } from './seed/seed-if-empty';
import { serveFrontend } from './serve-frontend';
import { setupApp } from './setup-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200' });
  // Single-container deployment: also serve the built Angular app.
  if (process.env.STATIC_DIR) serveFrontend(app, process.env.STATIC_DIR);
  setupApp(app, true);
  // Free hosting has no shell: fill an empty database with demo data on first start.
  if (process.env.SEED_ON_START === 'true') {
    const n = await seedIfEmpty(app);
    if (n > 0) console.log(`Seeded ${n} synthetic demo postings.`);
  }
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
