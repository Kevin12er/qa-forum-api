import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CommentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(content: string, userId: string, threadId: string) {
    //create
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

  // find thread by id
  async findThreadById(threadId: string) {
    const thread = await this.prisma.thread.findUnique({
      where: {
        id: threadId,
      },
    });

    return thread;
  }

  async findAll(threadId: string) {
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
