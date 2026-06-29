import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, IsNull } from 'typeorm';
import { AppointmentEntity } from '../../../infrastructure/database/entities/appointment.entity';
import { NotificationLogEntity } from '../../../infrastructure/database/entities/notification-log.entity';

@Injectable()
export class ReminderCronService {
  private readonly logger = new Logger(ReminderCronService.name);

  constructor(
    @InjectRepository(AppointmentEntity)
    private readonly appointmentRepo: Repository<AppointmentEntity>,
    @InjectRepository(NotificationLogEntity)
    private readonly notificationLogRepo: Repository<NotificationLogEntity>,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleCron() {
    this.logger.debug('Running ReminderCronService...');
    
    // Find appointments that are exactly between 23 and 25 hours from now
    // and have not been reminded yet.
    const now = new Date();
    const twentyThreeHoursFromNow = new Date(now.getTime() + 23 * 60 * 60 * 1000);
    const twentyFiveHoursFromNow = new Date(now.getTime() + 25 * 60 * 60 * 1000);

    const upcomingAppointments = await this.appointmentRepo.find({
      where: {
        status: 'SCHEDULED',
        reminderSentAt: IsNull(),
        startTime: Between(twentyThreeHoursFromNow, twentyFiveHoursFromNow)
      },
      relations: {
        patient: true,
        professional: true
      }
    });

    if (upcomingAppointments.length === 0) {
      this.logger.debug('No upcoming appointments to remind in the next 24h.');
      return;
    }

    for (const apt of upcomingAppointments) {
      try {
        // SIMULATE SENDING WHATSAPP
        const message = `Hola ${apt.patient.firstName}, te recordamos que tienes una cita médica programada con tu profesional para mañana a las ${apt.startTime.toLocaleTimeString()}. ¡Te esperamos!`;
        
        this.logger.log(`[SIMULATED WHATSAPP] To: ${apt.patient.phone || 'Unknown'} - Message: ${message}`);

        // Log to database
        const log = this.notificationLogRepo.create({
          tenantId: apt.tenantId,
          patientId: apt.patientId,
          appointmentId: apt.id,
          type: 'WHATSAPP',
          message: message,
          status: 'SENT'
        });
        await this.notificationLogRepo.save(log);

        // Update appointment
        apt.reminderSentAt = new Date();
        await this.appointmentRepo.save(apt);
      } catch (err) {
        this.logger.error(`Failed to send reminder for appointment ${apt.id}`, err);
      }
    }
  }
}
