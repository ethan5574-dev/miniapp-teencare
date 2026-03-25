import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Parent } from '../../entities/parent.entity';
import { Student } from '../../entities/student.entity';
import { Class } from '../../entities/class.entity';
import { Subscription } from '../../entities/subscription.entity';
import { SeedController } from './seed.controller';
import { SeedService } from './seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([Parent, Student, Class, Subscription])],
  controllers: [SeedController],
  providers: [SeedService],
})
export class SeedModule {}
