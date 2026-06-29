import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan, Not } from 'typeorm';
import { ConflictException } from '@nestjs/common';
import { ScheduleAppointmentCommand } from './schedule-appointment.command';
import { AppointmentEntity } from '../../../infrastructure/database/entities/appointment.entity';

@CommandHandler(ScheduleAppointmentCommand)
export class ScheduleAppointmentHandler implements ICommandHandler<ScheduleAppointmentCommand> {
  constructor(
    @InjectRepository(AppointmentEntity)
    private readonly appointmentRepository: Repository<AppointmentEntity>,
  ) {}

  async execute(command: ScheduleAppointmentCommand): Promise<string> {
    const { tenantId, patientId, professionalId, startTime, reason } = command;

    // Default duration: 30 minutes
    const endTime = new Date(startTime);
    endTime.setMinutes(endTime.getMinutes() + 30);

    // Validate overlap
    const overlapping = await this.appointmentRepository.findOne({
      where: {
        tenantId,
        professionalId,
        status: Not('CANCELED'),
        startTime: LessThan(endTime),
        endTime: MoreThan(startTime),
      },
    });

    if (overlapping) {
      throw new ConflictException('The professional is already booked for this time slot.');
    }

    const appointment = this.appointmentRepository.create({
      tenantId,
      patientId,
      professionalId,
      startTime,
      endTime,
      reason,
      status: 'SCHEDULED',
    });

    await this.appointmentRepository.save(appointment);

    return appointment.id;
  }
}
