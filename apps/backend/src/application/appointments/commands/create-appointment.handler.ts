import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan, And } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
import { CreateAppointmentCommand } from './create-appointment.command';
import { AppointmentEntity } from '../../../infrastructure/database/entities/appointment.entity';

@CommandHandler(CreateAppointmentCommand)
export class CreateAppointmentHandler implements ICommandHandler<CreateAppointmentCommand> {
  constructor(
    @InjectRepository(AppointmentEntity)
    private readonly appointmentRepository: Repository<AppointmentEntity>,
  ) {}

  async execute(command: CreateAppointmentCommand): Promise<string> {
    const { tenantId, patientId, professionalId, branchId, roomId, startTime, endTime, reason, patientInsuranceId } = command;

    if (new Date(startTime) >= new Date(endTime)) {
      throw new BadRequestException('End time must be after start time');
    }

    // Check for overlap for the professional
    const overlappingProfessional = await this.appointmentRepository.findOne({
      where: {
        tenantId,
        professionalId,
        status: 'SCHEDULED',
        startTime: LessThan(new Date(endTime)),
        endTime: MoreThan(new Date(startTime)),
      },
    });

    if (overlappingProfessional) {
      throw new BadRequestException('Professional already has an appointment in this time slot');
    }

    // Check for overlap for the room
    const overlappingRoom = await this.appointmentRepository.findOne({
      where: {
        tenantId,
        roomId,
        status: 'SCHEDULED',
        startTime: LessThan(new Date(endTime)),
        endTime: MoreThan(new Date(startTime)),
      },
    });

    if (overlappingRoom) {
      throw new BadRequestException('Room already booked in this time slot');
    }

    const appointment = this.appointmentRepository.create({
      tenantId,
      patientId,
      professionalId,
      branchId,
      roomId,
      patientInsuranceId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      reason,
      status: 'SCHEDULED',
    });

    await this.appointmentRepository.save(appointment);

    return appointment.id;
  }
}
