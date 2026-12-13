import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JobPosting } from '../postings/job-posting.entity';
import { generateDemoPostings } from './seed-data';

/** Fills an empty database with the synthetic demo data. Never touches existing rows. */
export async function seedIfEmpty(app: INestApplication, count = 400): Promise<number> {
  const repo = app.get<Repository<JobPosting>>(getRepositoryToken(JobPosting));
  if ((await repo.count()) > 0) return 0;
  const rows = generateDemoPostings(count);
  for (let i = 0; i < rows.length; i += 100) {
    await repo.insert(rows.slice(i, i + 100));
  }
  return rows.length;
}
