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
    
    if (query.professionalId) whereClause.professionalId = query.professionalId;
    if (query.branchId) whereClause.branchId = query.branchId;
    // We could add date filtering here using Between(startOfDay, endOfDay) if we want.

    const appointments = await this.appointmentRepository.find({
      where: whereClause,
      relations: { 
        patient: true, 
        professional: true,
        branch: true,
        room: true,
        patientInsurance: {
          plan: {
            insurance: true
          }
        }
      },
      order: { startTime: 'ASC' },
    });

    return appointments.map(app => ({
      id: app.id,
      patientId: app.patientId,
      patientName: `${app.patient.firstName} ${app.patient.lastName}`,
      professionalId: app.professionalId,
      professionalName: `${app.professional.firstName} ${app.professional.lastName}`,
      branchName: app.branch?.name,
      roomName: app.room?.name,
      insuranceName: app.patientInsurance ? `${app.patientInsurance.plan.insurance.name} - ${app.patientInsurance.plan.name}` : null,
      startTime: app.startTime,
      endTime: app.endTime,
      reason: app.reason,
      status: app.status,
    }));
  }
}
