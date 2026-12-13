import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('job_postings')
export class JobPosting {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'varchar', length: 200 })
  company: string;

  @Index()
  @Column({ type: 'varchar', length: 120 })
  city: string;

  @Index()
  @Column({ type: 'varchar', length: 20 })
  role: string;

  @Column({ type: 'varchar', length: 20 })
  workMode: string;

  @Column({ type: 'varchar', length: 20 })
  seniority: string;

  @Column({ type: 'int', nullable: true })
  salaryMin: number | null;

  @Column({ type: 'int', nullable: true })
  salaryMax: number | null;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  skills: string[];

  /** 'demo' for synthetic seed data, 'manual' for postings imported by the user. */
  @Column({ type: 'varchar', length: 20, default: 'manual' })
  source: string;

  @Index()
  @Column({ type: 'date' })
  postedAt: string;

  @CreateDateColumn()
  createdAt: Date;
}
