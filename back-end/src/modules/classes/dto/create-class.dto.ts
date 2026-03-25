import { IsNotEmpty, IsString, IsEnum, IsInt, Min } from 'class-validator';
import { DayOfWeek } from '../../../entities/class.entity';

export class CreateClassDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  subject: string;

  @IsNotEmpty()
  @IsEnum(DayOfWeek)
  day_of_week: DayOfWeek;

  @IsNotEmpty()
  @IsString()
  time_slot: string; // e.g. "08:00-09:30"

  @IsNotEmpty()
  @IsString()
  teacher_name: string;

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  max_students: number;
}
