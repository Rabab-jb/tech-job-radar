import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsIn, IsOptional, IsString } from 'class-validator';

export class MatchProfileDto {
  @ApiProperty({ example: ['Angular', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'] })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(80)
  @IsString({ each: true })
  skills: string[];

  @ApiPropertyOptional({ enum: ['fullstack', 'frontend', 'backend', 'bi', 'software', 'other'] })
  @IsOptional()
  @IsIn(['fullstack', 'frontend', 'backend', 'bi', 'software', 'other'])
  role?: string;
}
