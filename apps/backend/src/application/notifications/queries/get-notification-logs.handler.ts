import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetNotificationLogsQuery } from './get-notification-logs.query';
import { NotificationLogEntity } from '../../../infrastructure/database/entities/notification-log.entity';

@QueryHandler(GetNotificationLogsQuery)
export class GetNotificationLogsHandler implements IQueryHandler<GetNotificationLogsQuery> {
  constructor(
    @InjectRepository(NotificationLogEntity)
    private readonly notificationLogRepo: Repository<NotificationLogEntity>,
  ) {}

  async execute(query: GetNotificationLogsQuery): Promise<any> {
    const { tenantId } = query;

    return this.notificationLogRepo.find({
      where: { tenantId },
      relations: {
        patient: true,
        appointment: {
          professional: true
        }
      },
      order: {
        sentAt: 'DESC'
      },
      take: 100 // Get latest 100 for dashboard
    });
  }
}
