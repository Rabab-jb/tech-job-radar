import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobPosting } from './job-posting.entity';
import { PostingsController } from './postings.controller';
import { PostingsService } from './postings.service';

@Module({
  imports: [TypeOrmModule.forFeature([JobPosting])],
  controllers: [PostingsController],
  providers: [PostingsService],
  exports: [TypeOrmModule],
})
export class PostingsModule {}
