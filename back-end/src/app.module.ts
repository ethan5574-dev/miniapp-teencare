import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { validateEnv } from './config/validation';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthModule } from './modules/health/health.module';
import { ParentsModule } from './modules/parents/parents.module';
import { StudentsModule } from './modules/students/students.module';
import { ClassesModule } from './modules/classes/classes.module';
import { RegistrationsModule } from './modules/registrations/registrations.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { SeedModule } from './modules/seed/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate: validateEnv,
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const config = configuration();
        return {
          type: 'postgres',
          host: config.db.host,
          port: config.db.port,
          username: config.db.username,
          password: config.db.password,
          database: config.db.name,
          autoLoadEntities: true,
          synchronize: config.db.synchronize,
        } as const;
      },
    }),
    HealthModule,
    ParentsModule,
    StudentsModule,
    ClassesModule,
    RegistrationsModule,
    SubscriptionsModule,
    SeedModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
