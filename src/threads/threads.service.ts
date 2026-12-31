import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ThreadsRepository } from './threads.repository.js';
import { CreateThreadDto } from './dto/create.dto.js';
import { UpdateThreadsDto } from './dto/update.dto.js';

@Injectable()
export class ThreadsService {
  constructor(private readonly threadsRepository: ThreadsRepository) {}

  async create(createThreadDto: CreateThreadDto, userId: string) {
    const isUserValid = await this.threadsRepository.findUserById(userId);

    if (!isUserValid) {
      throw new NotFoundException('Akun tidak valid');
    }

    const thread = await this.threadsRepository.create(
      createThreadDto.title,
      createThreadDto.content,
      userId,
    );

    return thread;
  };

  async findAll() {
    return this.threadsRepository.findAll();
  };

  async findMyThreads(userId: string) {
    return this.threadsRepository.findAllThreadsByUserId(userId);
  };

  async findOne(id: string) {
    const findThread = await this.threadsRepository.findThreadById(id);

    if (!findThread) {
      throw new NotFoundException('Thread tidak ditemukan');
    }

    return findThread;
  };

  async update(id: string, updateThreadDto: UpdateThreadsDto) {
    return this.threadsRepository.update(id, updateThreadDto);
  };

  async remove(id: string, userId: string): Promise<null> {
    const thread = await this.findOne(id);

    if (thread.userId !== userId) {
      throw new ForbiddenException('Kamu bukan pemilik thread ini');
    }

    await this.threadsRepository.remove(id);

    return null;
  };
};
