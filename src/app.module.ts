
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ThreadsModule } from './threads/threads.module.js';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TransformResponseInterceptor } from './common/interceptors/response.interceptor.js';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { CommentsModule } from './comments/comments.module.js';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ThreadsModule,
    CommentsModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR, //Response sukse
      useClass: TransformResponseInterceptor,
    },
    {
      provide: APP_FILTER, //menangani http execption
      useClass: HttpExceptionFilter,
    }
  ],
})
export class AppModule {}
