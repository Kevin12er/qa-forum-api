import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('register') 
    async register(@Body() createRegisterDto: RegisterDto) {
        return this.authService.register(createRegisterDto)
    };

    @Post('login')
    async login(@Body() createLoginDto: LoginDto) {
        return await this.authService.login(createLoginDto)
    };
}
