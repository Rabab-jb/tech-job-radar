import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class AnalyticsFilterDto {
  @ApiPropertyOptional({ enum: ['fullstack', 'frontend', 'backend', 'bi', 'software', 'other'] })
  @IsOptional()
  @IsIn(['fullstack', 'frontend', 'backend', 'bi', 'software', 'other'])
  role?: string;

  @ApiPropertyOptional({ example: 'Madrid' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ enum: ['remote', 'hybrid', 'onsite', 'unspecified'] })
  @IsOptional()
  @IsIn(['remote', 'hybrid', 'onsite', 'unspecified'])
  workMode?: string;

  @ApiPropertyOptional({ enum: ['junior', 'mid', 'senior', 'lead'] })
  @IsOptional()
  @IsIn(['junior', 'mid', 'senior', 'lead'])
  seniority?: string;
}

export class QueryPostingsDto extends AnalyticsFilterDto {
  @ApiPropertyOptional({ description: 'Free-text search in title, company and description' })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number = 20;
}
