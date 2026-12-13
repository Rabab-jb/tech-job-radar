import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsIn, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class CreatePostingDto {
  @ApiProperty({ example: 'Full Stack Developer (Angular + Java)' })
  @IsString()
  @MinLength(3)
  title: string;

  @ApiProperty({ example: 'ACME Consulting' })
  @IsString()
  @MinLength(1)
  company: string;

  @ApiProperty({ example: 'Madrid' })
  @IsString()
  @MinLength(1)
  city: string;

  @ApiProperty({ description: 'Full text of the job ad. Skills are extracted from it.' })
  @IsString()
  @MinLength(20)
  description: string;

  @ApiPropertyOptional({ example: 38000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1_000_000)
  salaryMin?: number;

  @ApiPropertyOptional({ example: 45000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1_000_000)
  salaryMax?: number;

  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @IsDateString()
  postedAt?: string;

  @ApiPropertyOptional({ enum: ['remote', 'hybrid', 'onsite', 'unspecified'] })
  @IsOptional()
  @IsIn(['remote', 'hybrid', 'onsite', 'unspecified'])
  workMode?: string;
}
