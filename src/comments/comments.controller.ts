import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { CommentsService } from './comments.service.js';
import { CreateCommentDto } from './dto/create.comment.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';

@Controller('threads/:threadId/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ResponseMessage('Komentar berhasil dibuat')
  create(
    @Param('threadId') threadId: string,
    @Body() createCommentDto: CreateCommentDto,
    @Request() request: any,
  ) {
    const userId = request.user.sub;
    return this.commentsService.create(createCommentDto.content, userId, threadId);
  }

  @Get()
  findAll(@Param('threadId') threadId: string) {
    return this.commentsService.findAllByThreadId(threadId);
  }
}