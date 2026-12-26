import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateThreadDto } from './dto/create.dto.js';
import { UpdateThreadsDto } from './dto/update.dto.js';

@Injectable()
export class ThreadsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createThreadDto: CreateThreadDto, userId: string) {
    const isUserValid = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!isUserValid) {
      throw new NotFoundException('Akun tidak valid');
    }

    return this.prisma.thread.create({
      data: {
        title: createThreadDto.title,
        content: createThreadDto.content,
        userId: userId,
      },
    });
  }

  async findAll() {
    return this.prisma.thread.findMany();
  }

  async findMyThreads(userId: string) {
    return this.prisma.thread.findMany({
      where: {
        userId: userId,
      },
    });
  }

  async findOne(id: string) {
    const findThread = await this.prisma.thread.findUnique({
      where: {
        id: id,
      },
    });

    if (!findThread) {
      throw new NotFoundException('Thread tidak ditemukan');
    }

    return findThread;
  }

  async update(id: string, userId: string, updateThreadDto: UpdateThreadsDto) {
    const thread = await this.findOne(id);

    if (thread.userId !== userId) {
      throw new ForbiddenException('Kamu bukan pemilik thread ini');
    }

    return this.prisma.thread.update({
      where: {
        id: id,
      },
      data: {
        title: updateThreadDto.title,
        content: updateThreadDto.content,
      },
    });
  };

  async remove(id: string, userId: string): Promise<null> {
    const thread = await this.findOne(id);

    if (thread.userId !== userId) {
        throw new ForbiddenException('Kamu bukan pemilik thread ini')
    }

    await this.prisma.thread.delete({
        where: {
            id: id
        }
    });
    return null
  };
} 
