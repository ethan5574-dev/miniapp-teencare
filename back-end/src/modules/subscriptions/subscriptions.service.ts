import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription } from '../../entities/subscription.entity';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subRepo: Repository<Subscription>,
  ) {}

  async create(dto: CreateSubscriptionDto): Promise<Subscription> {
    const sub = this.subRepo.create(dto);
    return this.subRepo.save(sub);
  }

  async findOne(id: number): Promise<Subscription> {
    const sub = await this.subRepo.findOne({
      where: { id },
      relations: ['student'],
    });
    if (!sub) throw new NotFoundException(`Subscription #${id} not found`);
    return {
      ...sub,
      remaining_sessions: sub.total_sessions - sub.used_sessions,
    } as any;
  }

  async useSession(id: number): Promise<Subscription> {
    const sub = await this.subRepo.findOne({ where: { id } });
    if (!sub) throw new NotFoundException(`Subscription #${id} not found`);

    if (sub.used_sessions >= sub.total_sessions) {
      throw new BadRequestException('Gói học đã hết buổi');
    }

    sub.used_sessions += 1;
    return this.subRepo.save(sub);
  }

  async findAll(): Promise<Subscription[]> {
    return this.subRepo.find({ relations: ['student'] });
  }
}
