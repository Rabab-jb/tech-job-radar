import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsModule } from './analytics/analytics.module';
import { JobPosting } from './postings/job-posting.entity';
import { PostingsModule } from './postings/postings.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.get<string>('DATABASE_URL', 'postgres://radar:radar@localhost:5432/radar'),
        entities: [JobPosting],
        // Schema sync keeps the demo easy to run. For production, replace it with migrations.
        synchronize: true,
      }),
    }),
    PostingsModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
