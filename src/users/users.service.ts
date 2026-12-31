import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository.js';


@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findOne(id: string) {
    const user = await this.usersRepository.findUserById(id)

    if(!user) {
      throw new NotFoundException("Users tidak ditemukan");
    };
    return user;
  };
}
