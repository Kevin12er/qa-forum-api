import { IsEmail, IsString, IsNotEmpty, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';


export class RegisterDto {
    @Transform(({value}) => (typeof value === 'string' ? value.trim() : value))
    @IsNotEmpty({message: 'Field tidak boleh kosong'})
    @IsString({message: 'Masukkan nama yang valid'})
    username: string

    @IsEmail({}, {message: 'Email tidak valid'})
    @IsNotEmpty({message: 'Email tidak boleh kosong'})
    email: string

    @IsString({message: 'Masukkan password yang valid'})
    @IsNotEmpty({message: 'Password tidak boleh ksoong'})
    @MinLength(6, {message: 'Password minimal 6 karakter'})
    password: string
}
