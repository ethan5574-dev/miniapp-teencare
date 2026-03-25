import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Class, DayOfWeek } from '../../entities/class.entity';
import { CreateClassDto } from './dto/create-class.dto';

@Injectable()
export class ClassesService {
  constructor(
    @InjectRepository(Class)
    private readonly classRepo: Repository<Class>,
  ) {}

  async create(dto: CreateClassDto): Promise<Class> {
    const cls = this.classRepo.create(dto);
    return this.classRepo.save(cls);
  }

  async findAll(day?: DayOfWeek): Promise<Class[]> {
    if (day) {
      return this.classRepo.find({
        where: { day_of_week: day },
        relations: ['registrations'],
      });
    }
    return this.classRepo.find({ relations: ['registrations'] });
  }

  async findOne(id: number): Promise<Class> {
    const cls = await this.classRepo.findOne({
      where: { id },
      relations: ['registrations', 'registrations.student'],
    });
    if (!cls) throw new NotFoundException(`Class #${id} not found`);
    return cls;
  }
}
