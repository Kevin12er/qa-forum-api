import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @IsString({ message: 'Isi komentar harus berupa string' })
  @IsNotEmpty({ message: 'Isi komentar tidak boleh kosong' })
  @MaxLength(500, { message: 'Isi komentar tidak boleh melebihi 500 karakter' })
  content: string;
}