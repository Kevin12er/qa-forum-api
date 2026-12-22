import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService, private readonly jwtService: JwtService) {}


    //register
    async register(createregisterDto: RegisterDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: {
                email: createregisterDto.email
            }
        });

        if (existingUser) {
            throw new ConflictException('Email sudah terdaftar')
        };

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(createregisterDto.password, saltRounds)

        return this.prisma.user.create({
            data: {
                username: createregisterDto.username,
                email: createregisterDto.email,
                password: hashedPassword
            }
        });
    }










}
