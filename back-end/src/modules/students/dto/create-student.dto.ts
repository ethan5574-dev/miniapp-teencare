import { IsNotEmpty, IsString, IsEnum, IsInt } from 'class-validator';
import { Gender } from '../../../entities/student.entity';

export class CreateStudentDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  dob: string; // YYYY-MM-DD

  @IsNotEmpty()
  @IsEnum(Gender)
  gender: Gender;

  @IsNotEmpty()
  @IsString()
  current_grade: string;

  @IsNotEmpty()
  @IsInt()
  parent_id: number;
}
