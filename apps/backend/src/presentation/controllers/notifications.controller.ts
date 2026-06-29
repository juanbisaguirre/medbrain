import { Controller, Get, UseGuards, Req, Post } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../infrastructure/auth/guards/roles.guard';
import { Roles } from '../../infrastructure/auth/decorators/roles.decorator';
import { Role } from 'shared';
import { GetNotificationLogsQuery } from '../../application/notifications/queries/get-notification-logs.query';
import { ReminderCronService } from '../../application/notifications/services/reminder.cron';

@Controller('notifications')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class NotificationsController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly reminderService: ReminderCronService,
  ) {}

  @Get('logs')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER, Role.RECEPTIONIST)
  async getLogs(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetNotificationLogsQuery(tenantId));
  }

  // Manual trigger for testing
  @Post('trigger-cron')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async triggerCron() {
    await this.reminderService.handleCron();
    return { message: 'Cron job triggered manually' };
  }
}
