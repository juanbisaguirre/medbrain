import { CommandHandler, ICommandHandler, CommandBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { UpdateAppointmentStatusCommand } from './update-appointment-status.command';
import { AppointmentEntity } from '../../../infrastructure/database/entities/appointment.entity';
import { CreateInvoiceCommand } from '../../billing/commands/create-invoice.command';

@CommandHandler(UpdateAppointmentStatusCommand)
export class UpdateAppointmentStatusHandler implements ICommandHandler<UpdateAppointmentStatusCommand> {
  constructor(
    @InjectRepository(AppointmentEntity)
    private readonly appointmentRepository: Repository<AppointmentEntity>,
    private readonly commandBus: CommandBus,
  ) {}

  async execute(command: UpdateAppointmentStatusCommand): Promise<void> {
    const { tenantId, appointmentId, status } = command;

    const appointment = await this.appointmentRepository.findOne({
      where: { id: appointmentId, tenantId },
      relations: { professional: true },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    const previousStatus = appointment.status;
    appointment.status = status;
    await this.appointmentRepository.save(appointment);

    // Auto-generate invoice when appointment is completed
    if (status === 'COMPLETED' && previousStatus !== 'COMPLETED') {
      await this.commandBus.execute(
        new CreateInvoiceCommand(
          tenantId,
          appointment.patientId,
          appointment.id,
          0, // Base amount is 0, receptionist will edit it
          [
            {
              description: `Consulta Médica - Dr/a. ${appointment.professional.firstName} ${appointment.professional.lastName}`,
              quantity: 1,
              unitPrice: 0,
            }
          ]
        )
      );
    }
  }
}
