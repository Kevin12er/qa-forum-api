import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateThreadDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Masukkan judul yang valid' })
  @IsNotEmpty({ message: 'Field judul tidak boleh kosong' })
  @MaxLength(20, { message: 'Tidak bisa melebihi 20 karakter' })
  title: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty({ message: 'Pesan tidak boleh kosong' })
  @MaxLength(100, {
    message: 'Tidak bisa melebihi 100 karakter',
  })
  @IsString({message: 'Masukkan pesan yang valid'})
  content: string;
}
