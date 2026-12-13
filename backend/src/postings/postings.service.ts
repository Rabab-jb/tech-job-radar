import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { extractSkills, inferRole, inferSeniority, inferWorkMode } from '../skills/skill-extractor';
import { CreatePostingDto } from './dto/create-posting.dto';
import { QueryPostingsDto } from './dto/query-postings.dto';
import { JobPosting } from './job-posting.entity';

@Injectable()
export class PostingsService {
  constructor(@InjectRepository(JobPosting) private readonly repo: Repository<JobPosting>) {}

  /** Creates a posting and derives role, seniority, work mode and skills from its text. */
  create(dto: CreatePostingDto): Promise<JobPosting> {
    const text = `${dto.title}\n${dto.description}`;
    const posting = this.repo.create({
      title: dto.title.trim(),
      company: dto.company.trim(),
      city: dto.city.trim(),
      description: dto.description.trim(),
      salaryMin: dto.salaryMin ?? null,
      salaryMax: dto.salaryMax ?? null,
      postedAt: dto.postedAt ?? new Date().toISOString().slice(0, 10),
      role: inferRole(dto.title),
      seniority: inferSeniority(text),
      workMode: dto.workMode ?? inferWorkMode(text),
      skills: extractSkills(text),
      source: 'manual',
    });
    return this.repo.save(posting);
  }

  async findAll(query: QueryPostingsDto): Promise<{ items: JobPosting[]; total: number; page: number; pageSize: number }> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const qb = this.repo.createQueryBuilder('p');
    if (query.role) qb.andWhere('p.role = :role', { role: query.role });
    if (query.city) qb.andWhere('LOWER(p.city) = LOWER(:city)', { city: query.city });
    if (query.workMode) qb.andWhere('p.workMode = :workMode', { workMode: query.workMode });
    if (query.seniority) qb.andWhere('p.seniority = :seniority', { seniority: query.seniority });
    if (query.q) {
      qb.andWhere('(p.title ILIKE :q OR p.company ILIKE :q OR p.description ILIKE :q)', { q: `%${query.q}%` });
    }
    const [items, total] = await qb
      .orderBy('p.postedAt', 'DESC')
      .addOrderBy('p.id', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();
    return { items, total, page, pageSize };
  }

  async findOne(id: number): Promise<JobPosting> {
    const posting = await this.repo.findOneBy({ id });
    if (!posting) throw new NotFoundException(`Posting ${id} not found`);
    return posting;
  }

  async remove(id: number): Promise<void> {
    const result = await this.repo.delete(id);
    if (!result.affected) throw new NotFoundException(`Posting ${id} not found`);
  }
}
