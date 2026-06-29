import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetOperationalReportQuery } from './get-operational-report.query';
import { AppointmentEntity } from '../../../infrastructure/database/entities/appointment.entity';

@QueryHandler(GetOperationalReportQuery)
export class GetOperationalReportHandler implements IQueryHandler<GetOperationalReportQuery> {
  constructor(
    @InjectRepository(AppointmentEntity)
    private readonly appointmentRepository: Repository<AppointmentEntity>,
  ) {}

  async execute(query: GetOperationalReportQuery): Promise<any> {
    const { tenantId } = query;

    // 1. Attendance Rate
    const allAppointments = await this.appointmentRepository.find({
      where: { tenantId }
    });

    const statusCounts = {
      SCHEDULED: 0,
      CONFIRMED: 0,
      WAITING: 0,
      COMPLETED: 0,
      CANCELED: 0,
      NO_SHOW: 0,
    };

    allAppointments.forEach(apt => {
      if (statusCounts[apt.status] !== undefined) {
        statusCounts[apt.status]++;
      }
    });

    const attendanceStats = [
      { name: 'Completadas', value: statusCounts.COMPLETED },
      { name: 'Canceladas', value: statusCounts.CANCELED },
      { name: 'No Asistió', value: statusCounts.NO_SHOW },
    ];

    // 2. Top Professionals by appointment volume
    const professionalCounts: Record<string, number> = {};
    
    // We need to fetch professionals to get their names. For now, we'll group by professionalId.
    const appsWithProf = await this.appointmentRepository.find({
      where: { tenantId },
      relations: { professional: true }
    });

    appsWithProf.forEach(apt => {
      if (apt.professional) {
        const name = apt.professional.email;
        professionalCounts[name] = (professionalCounts[name] || 0) + 1;
      }
    });

    const topProfessionals = Object.entries(professionalCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      attendanceStats,
      topProfessionals
    };
  }
}
