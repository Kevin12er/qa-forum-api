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

    //login
    async login(createLoginDto: LoginDto) {
        const isEmailExist = await this.prisma.user.findUnique({
            where: {
                email: createLoginDto.email
            }
        });

        if(!isEmailExist) {
            throw new UnauthorizedException('Email atau password salah')
        };

        const isPasswordValid = await bcrypt.compare(
            createLoginDto.password,
            isEmailExist.password
        );

        if(!isPasswordValid) {
            throw new UnauthorizedException('Email atau password salah')
        };

        
        const payload = { sub: isEmailExist.id, email: isEmailExist.email }
        const accessToken = await this.jwtService.signAsync(payload)

        return {
            id: isEmailExist.id,
            username: isEmailExist.username,
            email: isEmailExist.email,
            accessToken
        }
    }
}
