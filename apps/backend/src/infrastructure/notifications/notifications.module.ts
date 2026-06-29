import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationLogEntity } from '../database/entities/notification-log.entity';
import { AppointmentEntity } from '../database/entities/appointment.entity';
import { NotificationsController } from '../../presentation/controllers/notifications.controller';
import { ReminderCronService } from '../../application/notifications/services/reminder.cron';
import { GetNotificationLogsHandler } from '../../application/notifications/queries/get-notification-logs.handler';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([NotificationLogEntity, AppointmentEntity]),
  ],
  controllers: [NotificationsController],
  providers: [
    ReminderCronService,
    GetNotificationLogsHandler
  ],
})
export class NotificationsModule {}
