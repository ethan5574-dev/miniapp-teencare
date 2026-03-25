import { IsNotEmpty, IsString, IsInt, Min } from 'class-validator';

export class CreateSubscriptionDto {
  @IsNotEmpty()
  @IsInt()
  student_id: number;

  @IsNotEmpty()
  @IsString()
  package_name: string;

  @IsNotEmpty()
  @IsString()
  start_date: string; // YYYY-MM-DD

  @IsNotEmpty()
  @IsString()
  end_date: string; // YYYY-MM-DD

  @IsNotEmpty()
  @IsInt()
  @Min(1)
  total_sessions: number;
}
