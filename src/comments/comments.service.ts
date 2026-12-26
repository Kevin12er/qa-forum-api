
import { Injectable, NotFoundException } from '@nestjs/common';
import { CommentsRepository } from './comments.repository.js';

@Injectable()
export class CommentsService {
  constructor(
    private readonly commentsRepository: CommentsRepository,
  ) {}

  async create(content: string, userId: string, threadId: string) {
    // Periksa apakah Thread tersedia
    const isThreadValid =
      await this.commentsRepository.findThreadById(threadId);

    if (!isThreadValid) {
      throw new NotFoundException('Thread tidak ditemukan');
    }

    // Simpan Comment
    const comment = await this.commentsRepository.create(
      content,
      userId,
      threadId,
    );

    return comment;
  }

  async findAllByThreadId(threadId: string) {
    // Periksa apakah Thread tersedia
    const isThreadValid =
      await this.commentsRepository.findThreadById(threadId);

    if (!isThreadValid) {
      throw new NotFoundException('Thread tidak ditemukan');
    }

    // Ambil daftar komentar berdasarkan threadId
    const comments =
      await this.commentsRepository.findAll(threadId);

    return comments;
  }
}
