import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Parent } from '../../entities/parent.entity';
import { Student, Gender } from '../../entities/student.entity';
import { Class, DayOfWeek } from '../../entities/class.entity';
import { Subscription } from '../../entities/subscription.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Parent) private parentRepo: Repository<Parent>,
    @InjectRepository(Student) private studentRepo: Repository<Student>,
    @InjectRepository(Class) private classRepo: Repository<Class>,
    @InjectRepository(Subscription) private subRepo: Repository<Subscription>,
  ) {}

  async seed() {
    // Check if data already exists
    const existingParents = await this.parentRepo.count();
    if (existingParents > 0) {
      return { message: 'Database already seeded', seeded: false };
    }

    // 2 Parents
    const parent1 = await this.parentRepo.save(
      this.parentRepo.create({
        name: 'Nguyễn Văn An',
        phone: '0901234567',
        email: 'an.nguyen@gmail.com',
      }),
    );

    const parent2 = await this.parentRepo.save(
      this.parentRepo.create({
        name: 'Trần Thị Bình',
        phone: '0912345678',
        email: 'binh.tran@gmail.com',
      }),
    );

    // 3 Students
    const student1 = await this.studentRepo.save(
      this.studentRepo.create({
        name: 'Nguyễn Minh Anh',
        dob: '2012-05-15',
        gender: Gender.FEMALE,
        current_grade: '7',
        parent_id: parent1.id,
      }),
    );

    const student2 = await this.studentRepo.save(
      this.studentRepo.create({
        name: 'Nguyễn Đức Bảo',
        dob: '2014-08-20',
        gender: Gender.MALE,
        current_grade: '5',
        parent_id: parent1.id,
      }),
    );

    const student3 = await this.studentRepo.save(
      this.studentRepo.create({
        name: 'Trần Hải Yến',
        dob: '2013-03-10',
        gender: Gender.FEMALE,
        current_grade: '6',
        parent_id: parent2.id,
      }),
    );

    // 3 Classes
    await this.classRepo.save([
      this.classRepo.create({
        name: 'Toán nâng cao 7',
        subject: 'Toán',
        day_of_week: DayOfWeek.MONDAY,
        time_slot: '08:00-09:30',
        teacher_name: 'Cô Hương',
        max_students: 25,
      }),
      this.classRepo.create({
        name: 'Tiếng Anh giao tiếp',
        subject: 'Tiếng Anh',
        day_of_week: DayOfWeek.WEDNESDAY,
        time_slot: '14:00-15:30',
        teacher_name: 'Thầy David',
        max_students: 20,
      }),
      this.classRepo.create({
        name: 'Khoa học tự nhiên 6',
        subject: 'Khoa học',
        day_of_week: DayOfWeek.FRIDAY,
        time_slot: '08:00-09:30',
        teacher_name: 'Thầy Tuấn',
        max_students: 30,
      }),
    ]);

    // Subscriptions for each student
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 3);
    const endDateStr = endDate.toISOString().split('T')[0];
    const startDateStr = new Date().toISOString().split('T')[0];

    await this.subRepo.save([
      this.subRepo.create({
        student_id: student1.id,
        package_name: 'Gói 3 tháng - 24 buổi',
        start_date: startDateStr,
        end_date: endDateStr,
        total_sessions: 24,
        used_sessions: 0,
      }),
      this.subRepo.create({
        student_id: student2.id,
        package_name: 'Gói 1 tháng - 8 buổi',
        start_date: startDateStr,
        end_date: endDateStr,
        total_sessions: 8,
        used_sessions: 0,
      }),
      this.subRepo.create({
        student_id: student3.id,
        package_name: 'Gói 3 tháng - 24 buổi',
        start_date: startDateStr,
        end_date: endDateStr,
        total_sessions: 24,
        used_sessions: 2,
      }),
    ]);

    this.logger.log('Database seeded successfully!');
    return {
      message: 'Seeded successfully',
      seeded: true,
      data: {
        parents: 2,
        students: 3,
        classes: 3,
        subscriptions: 3,
      },
    };
  }
}
