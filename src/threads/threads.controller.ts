import {
  Body,
  Controller,
  Post,
  Request,
  UseGuards,
  Get,
  Put,
  Param,
  Delete,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CreateThreadDto } from './dto/create.dto.js';
import { ThreadsService } from './threads.service.js';
import { UpdateThreadsDto } from './dto/update.dto.js';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ResponseMessage } from "../common/decorators/response-message.decorator.js";

@Controller('threads')
export class ThreadsController {
  constructor(private readonly threadsService: ThreadsService) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ResponseMessage('Thread berhasil dibuat')
  create(@Body() createThreadDto: CreateThreadDto, @Request() request: any) {
    const userId = request.user.sub;
    return this.threadsService.create(createThreadDto, userId);
  }

  @Get()
  findAll() {
    return this.threadsService.findAll();
  }

  @Get('my-threads')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  findMyThreads(@Request() request: any) {
    const userId = request.user.sub;
    return this.threadsService.findMyThreads(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.threadsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ResponseMessage('Thread berhasil diupdate')
  update(
    @Param('id') id: string,
    @Body() updateThreadsDto: UpdateThreadsDto,
    @Request() request: any,
  ) {
    const userId = request.user.sub;
    return this.threadsService.update(id, userId, updateThreadsDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ResponseMessage('Thread berhasil dihapus')
  remove(@Param('id') id: string, @Request() request: any) {
    const userId = request.user.sub;
    return this.threadsService.remove(id, userId);
  }
}
