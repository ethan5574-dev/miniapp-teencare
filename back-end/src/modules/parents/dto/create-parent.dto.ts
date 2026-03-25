import { IsNotEmpty, IsString, IsEmail } from 'class-validator';

export class CreateParentDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  phone: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;
}
