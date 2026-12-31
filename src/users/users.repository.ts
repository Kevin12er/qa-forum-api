import { PrismaService } from "../prisma/prisma.service.js";
import { Injectable } from '@nestjs/common';


@Injectable()
export class UsersRepository {
    constructor(private readonly prisma: PrismaService) {}

    async findUserById(id: string) {
        const user = await this.prisma.user.findUnique({
            where: {
                id: id
            }, 
            select: {
                id: true,
                username: true,
                email: true,
                createdAt: true
            }
        });
        return user;
    };
}