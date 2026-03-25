import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Class } from './class.entity';
import { Student } from './student.entity';

@Entity('class_registrations')
export class ClassRegistration {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  class_id: number;

  @Column()
  student_id: number;

  @ManyToOne(() => Class, (cls) => cls.registrations, { eager: true })
  @JoinColumn({ name: 'class_id' })
  classEntity: Class;

  @ManyToOne(() => Student, (student) => student.registrations)
  @JoinColumn({ name: 'student_id' })
  student: Student;

  @CreateDateColumn()
  registered_at: Date;
}
