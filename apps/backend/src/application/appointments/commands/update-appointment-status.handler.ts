import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { UpdateAppointmentStatusCommand } from './update-appointment-status.command';
import { AppointmentEntity } from '../../../infrastructure/database/entities/appointment.entity';

@CommandHandler(UpdateAppointmentStatusCommand)
export class UpdateAppointmentStatusHandler implements ICommandHandler<UpdateAppointmentStatusCommand> {
  constructor(
    @InjectRepository(AppointmentEntity)
    private readonly appointmentRepository: Repository<AppointmentEntity>,
  ) {}

  async execute(command: UpdateAppointmentStatusCommand): Promise<void> {
    const { tenantId, appointmentId, status } = command;

    const appointment = await this.appointmentRepository.findOne({
      where: { id: appointmentId, tenantId },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    appointment.status = status;
    await this.appointmentRepository.save(appointment);
  }
}
