import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppModule } from '../app.module';
import { JobPosting } from '../postings/job-posting.entity';
import { generateDemoPostings } from './seed-data';

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  const repo = app.get<Repository<JobPosting>>(getRepositoryToken(JobPosting));
  const count = Number(process.argv[2] ?? 400);

  await repo.delete({ source: 'demo' });
  const rows = generateDemoPostings(count);
  // Insert in chunks to keep each statement small.
  for (let i = 0; i < rows.length; i += 100) {
    await repo.insert(rows.slice(i, i + 100));
  }
  console.log(`Seeded ${rows.length} synthetic demo postings (source = 'demo').`);
  await app.close();
}

void run();
