import { IsNotEmpty, IsInt } from 'class-validator';

export class CreateRegistrationDto {
  @IsNotEmpty()
  @IsInt()
  student_id: number;
}
