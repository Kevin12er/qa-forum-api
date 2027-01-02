import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateThreadsDto } from './dto/update.dto.js';

@Injectable()
export class ThreadsRepository {
  constructor(private readonly prisma: PrismaService) {}

  //find user id dulu
  async findUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: id,
      },
    });

    return user;
  }

  //create
  async create(title: string, content: string, userId: string) {
    const thread = await this.prisma.thread.create({
      data: {
        title: title,
        content: content,
        userId: userId,
      },
    });
    return thread;
  }

  //find all
  async findAll() {
    return await this.prisma.thread.findMany();
  }

  //find all by user id
  async findAllThreadsByUserId(userId: string) {
    const userById = await this.prisma.thread.findMany({
      where: {
        userId: userId,
      },
    });

    return userById;
  }

  //find thread by id
  async findThreadById(id: string) {
    return await this.prisma.thread.findUnique({
      where: {
        id: id,
      },
    });
  }

  //update
  async update(id: string, updateThreadDto: UpdateThreadsDto) {
    const thread = await this.prisma.thread.update({
      where: {
        id: id,
      },
      data: {
        title: updateThreadDto.title,
        content: updateThreadDto.content,
      },
    });

    return thread;
  }

  //remove
  async remove(id: string) {
    await this.prisma.$transaction([
      this.prisma.comment.deleteMany({
        where: {
          threadId: id,
        },
      }),
      this.prisma.thread.delete({
        where: {
          id: id,
        },
      }),
    ]);
  }
}
