import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreatePostingDto } from './dto/create-posting.dto';
import { QueryPostingsDto } from './dto/query-postings.dto';
import { PostingsService } from './postings.service';

@ApiTags('postings')
@Controller('postings')
export class PostingsController {
  constructor(private readonly postings: PostingsService) {}

  @Post()
  create(@Body() dto: CreatePostingDto) {
    return this.postings.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryPostingsDto) {
    return this.postings.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.postings.findOne(id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.postings.remove(id);
  }
}
