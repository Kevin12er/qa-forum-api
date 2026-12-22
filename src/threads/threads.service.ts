import { Injectable, NotFoundException } from '@nestjs/common';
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
  };



  
}
