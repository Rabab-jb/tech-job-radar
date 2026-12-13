import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { AnalyticsFilterDto } from '../postings/dto/query-postings.dto';
import { SKILLS } from '../skills/skill-dictionary';
import { AnalyticsService } from './analytics.service';
import { MatchProfileDto } from './match.dto';

class TopSkillsQuery extends AnalyticsFilterDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(60)
  limit?: number;
}

class SkillQuery extends AnalyticsFilterDto {
  @IsString()
  skill: string;
}

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  /** The skill catalogue the extractor understands, so the UI can offer it as choices. */
  @Get('skills')
  skills() {
    return SKILLS.map(({ name, category }) => ({ name, category }));
  }

  @Get('summary')
  summary(@Query() filter: AnalyticsFilterDto) {
    return this.analytics.summary(filter);
  }

  @Get('top-skills')
  @ApiQuery({ name: 'limit', required: false, type: Number })
  topSkills(@Query() query: TopSkillsQuery) {
    const { limit, ...filter } = query;
    return this.analytics.topSkills(filter, limit ?? 15);
  }

  @Get('cooccurrence')
  cooccurrence(@Query() query: SkillQuery) {
    const { skill, ...filter } = query;
    return this.analytics.cooccurrence(skill, filter);
  }

  @Get('monthly-demand')
  monthlyDemand(@Query() query: SkillQuery) {
    const { skill, ...filter } = query;
    return this.analytics.monthlyDemand(skill, filter);
  }

  @Get('salary-by-role')
  salaryByRole(@Query() filter: AnalyticsFilterDto) {
    return this.analytics.salaryByRole(filter);
  }

  @Post('match')
  match(@Body() body: MatchProfileDto) {
    return this.analytics.match(body.skills, body.role ? { role: body.role } : {});
  }
}
