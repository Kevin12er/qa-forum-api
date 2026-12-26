import { Module } from '@nestjs/common';
import { ThreadsController } from './threads.controller.js';
import { ThreadsService } from './threads.service.js';
import { ThreadsRepository } from './threads.repository.js';

@Module({
  controllers: [ThreadsController],
  providers: [ThreadsService, ThreadsRepository]
})
export class ThreadsModule {}
