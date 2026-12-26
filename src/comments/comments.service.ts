import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCommentDto } from './dto/create.comment.dto.js';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(content: string, userId: string, threadId: string) {
    // Periksa apakah Thread tersedia
    const isThreadValid = await this.prisma.thread.findUnique({
      where: {
        id: threadId,
      },
    });

    if (!isThreadValid) {
      throw new NotFoundException('Thread tidak ditemukan');
    }

    // Simpan Comment
    const comment = await this.prisma.comment.create({
      data: {
        content: content,
        userId: userId,
        threadId: threadId,
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            username: true,
          },
        },
        thread: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return comment;
  }

  async findAllByThreadId(threadId: string) {
    // Periksa apakah Thread tersedia
    const isThreadValid = await this.prisma.thread.findUnique({
      where: {
        id: threadId,
      },
    });

    if (!isThreadValid) {
      throw new NotFoundException('Thread tidak ditemukan');
    }

    // Ambil daftar komentar berdasarkan threadId
    const comments = await this.prisma.comment.findMany({
      where: {
        threadId: threadId,
      },
      orderBy: {
        createdAt: 'asc', //komentar diampilkan dari yang paling lama ke terbaru
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    return comments;
  }
}