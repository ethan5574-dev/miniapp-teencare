import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Parent } from './parent.entity';
import { ClassRegistration } from './class-registration.entity';
import { Subscription } from './subscription.entity';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'date' })
  dob: string;

  @Column({ type: 'enum', enum: Gender })
  gender: Gender;

  @Column()
  current_grade: string;

  @Column()
  parent_id: number;

  @ManyToOne(() => Parent, (parent) => parent.students, { eager: true })
  @JoinColumn({ name: 'parent_id' })
  parent: Parent;

  @OneToMany(() => ClassRegistration, (reg) => reg.student)
  registrations: ClassRegistration[];

  @OneToMany(() => Subscription, (sub) => sub.student)
  subscriptions: Subscription[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
