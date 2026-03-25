import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClassRegistration } from '../../entities/class-registration.entity';
import { Class } from '../../entities/class.entity';
import { Student } from '../../entities/student.entity';
import { Subscription } from '../../entities/subscription.entity';
import { CreateRegistrationDto } from './dto/create-registration.dto';

@Injectable()
export class RegistrationsService {
  constructor(
    @InjectRepository(ClassRegistration)
    private readonly regRepo: Repository<ClassRegistration>,
    @InjectRepository(Class)
    private readonly classRepo: Repository<Class>,
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
    @InjectRepository(Subscription)
    private readonly subRepo: Repository<Subscription>,
  ) {}

  async register(
    classId: number,
    dto: CreateRegistrationDto,
  ): Promise<ClassRegistration> {
    // 1. Validate class exists
    const cls = await this.classRepo.findOne({
      where: { id: classId },
      relations: ['registrations'],
    });
    if (!cls) throw new NotFoundException(`Class #${classId} not found`);

    // 2. Validate student exists
    const student = await this.studentRepo.findOne({
      where: { id: dto.student_id },
    });
    if (!student)
      throw new NotFoundException(`Student #${dto.student_id} not found`);

    // 3. Check max capacity
    if (cls.registrations.length >= cls.max_students) {
      throw new BadRequestException(
        `Lớp đã đạt sĩ số tối đa (${cls.max_students} học sinh)`,
      );
    }

    // 4. Check duplicate registration
    const existingReg = cls.registrations.find(
      (r) => r.student_id === dto.student_id,
    );
    if (existingReg) {
      throw new BadRequestException('Học sinh đã đăng ký lớp này rồi');
    }

    // 5. Check schedule conflict (same day_of_week + overlapping time_slot)
    const studentRegs = await this.regRepo.find({
      where: { student_id: dto.student_id },
      relations: ['classEntity'],
    });

    for (const reg of studentRegs) {
      if (
        reg.classEntity.day_of_week === cls.day_of_week &&
        this.isTimeOverlap(reg.classEntity.time_slot, cls.time_slot)
      ) {
        throw new BadRequestException(
          `Trùng lịch với lớp "${reg.classEntity.name}" (${reg.classEntity.day_of_week} ${reg.classEntity.time_slot})`,
        );
      }
    }

    // 6. Check subscription validity
    const activeSub = await this.subRepo.findOne({
      where: { student_id: dto.student_id },
      order: { end_date: 'DESC' },
    });

    if (!activeSub) {
      throw new BadRequestException('Học sinh chưa có gói học nào');
    }

    const today = new Date();
    const endDate = new Date(activeSub.end_date);
    if (endDate < today) {
      throw new BadRequestException(
        `Gói học "${activeSub.package_name}" đã hết hạn (${activeSub.end_date})`,
      );
    }

    if (activeSub.used_sessions >= activeSub.total_sessions) {
      throw new BadRequestException(
        `Gói học "${activeSub.package_name}" đã dùng hết buổi (${activeSub.used_sessions}/${activeSub.total_sessions})`,
      );
    }

    // 7. Create registration & increment used_sessions
    const registration = this.regRepo.create({
      class_id: classId,
      student_id: dto.student_id,
    });

    activeSub.used_sessions += 1;
    await this.subRepo.save(activeSub);

    return this.regRepo.save(registration);
  }

  async cancel(id: number): Promise<{ message: string; refunded: boolean }> {
    const reg = await this.regRepo.findOne({
      where: { id },
      relations: ['classEntity'],
    });
    if (!reg) throw new NotFoundException(`Registration #${id} not found`);

    // Determine if cancellation is > 24h before class time
    const now = new Date();
    const classTime = this.getNextClassDateTime(
      reg.classEntity.day_of_week,
      reg.classEntity.time_slot,
    );
    const hoursUntilClass =
      (classTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    let refunded = false;

    if (hoursUntilClass > 24) {
      // Refund 1 session
      const sub = await this.subRepo.findOne({
        where: { student_id: reg.student_id },
        order: { end_date: 'DESC' },
      });
      if (sub && sub.used_sessions > 0) {
        sub.used_sessions -= 1;
        await this.subRepo.save(sub);
        refunded = true;
      }
    }

    await this.regRepo.remove(reg);

    return {
      message: refunded
        ? 'Hủy đăng ký thành công. Đã hoàn 1 buổi vào gói học.'
        : 'Hủy đăng ký thành công. Không hoàn buổi (hủy sát giờ < 24h).',
      refunded,
    };
  }

  async findAll(): Promise<ClassRegistration[]> {
    return this.regRepo.find({
      relations: ['classEntity', 'student'],
    });
  }

  // --- Helper methods ---

  private isTimeOverlap(slot1: string, slot2: string): boolean {
    const [start1, end1] = slot1.split('-').map(this.timeToMinutes);
    const [start2, end2] = slot2.split('-').map(this.timeToMinutes);
    return start1 < end2 && start2 < end1;
  }

  private timeToMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  }

  private getNextClassDateTime(dayOfWeek: string, timeSlot: string): Date {
    const days = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    const targetDay = days.indexOf(dayOfWeek);
    const now = new Date();
    const currentDay = now.getDay();

    let daysUntil = targetDay - currentDay;
    if (daysUntil <= 0) daysUntil += 7;

    const startTime = timeSlot.split('-')[0];
    const [hours, minutes] = startTime.split(':').map(Number);

    const classDate = new Date(now);
    classDate.setDate(now.getDate() + daysUntil);
    classDate.setHours(hours, minutes, 0, 0);

    return classDate;
  }
}
