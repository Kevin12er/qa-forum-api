import {
  IsString,
  IsNotEmpty,
  IsEmail,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class LoginDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Masukkan email yang valid' })
  @IsNotEmpty({ message: 'Field tidak boleh kosong' })
  @IsEmail({})
  email: string;

  @IsNotEmpty({ message: 'Password tidak boleh kosong' })
  @IsString({ message: 'Masukkan password yang valid' })
  password: string;
}
