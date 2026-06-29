import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetAppointmentsQuery } from './get-appointments.query';
import { AppointmentEntity } from '../../../infrastructure/database/entities/appointment.entity';

@QueryHandler(GetAppointmentsQuery)
export class GetAppointmentsHandler implements IQueryHandler<GetAppointmentsQuery> {
  constructor(
    @InjectRepository(AppointmentEntity)
    private readonly appointmentRepository: Repository<AppointmentEntity>,
  ) {}

  async execute(query: GetAppointmentsQuery): Promise<any[]> {
    const whereClause: any = { tenantId: query.tenantId };
    
    if (query.professionalId) {
      whereClause.professionalId = query.professionalId;
    }

    const appointments = await this.appointmentRepository.find({
      where: whereClause,
      relations: { patient: true, professional: true },
      order: { startTime: 'ASC' },
    });

    return appointments.map(app => ({
      id: app.id,
      patientId: app.patientId,
      patientName: `${app.patient.firstName} ${app.patient.lastName}`,
      professionalId: app.professionalId,
      professionalName: app.professional.email,
      startTime: app.startTime,
      endTime: app.endTime,
      reason: app.reason,
      status: app.status,
    }));
  }
}
