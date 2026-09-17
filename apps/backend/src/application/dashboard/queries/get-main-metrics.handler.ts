import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual } from 'typeorm';
import { Role } from 'shared';
import { GetMainMetricsQuery } from './get-main-metrics.query';
import { PatientEntity } from '../../../infrastructure/database/entities/patient.entity';
import { AppointmentEntity } from '../../../infrastructure/database/entities/appointment.entity';
import { PaymentEntity } from '../../../infrastructure/database/entities/billing.entity';

@QueryHandler(GetMainMetricsQuery)
export class GetMainMetricsHandler implements IQueryHandler<GetMainMetricsQuery> {
  constructor(
    @InjectRepository(PatientEntity)
    private readonly patientRepository: Repository<PatientEntity>,
    @InjectRepository(AppointmentEntity)
    private readonly appointmentRepository: Repository<AppointmentEntity>,
    @InjectRepository(PaymentEntity)
    private readonly paymentRepository: Repository<PaymentEntity>,
  ) {}

  async execute(query: GetMainMetricsQuery): Promise<any> {
    const { tenantId, role } = query;

    // 1. Total Patients
    const totalPatients = await this.patientRepository.count({
      where: { tenantId },
    });

    // 2. Appointments Today & Upcoming
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const appointmentsTodayCount = await this.appointmentRepository.count({
      where: {
        tenantId,
        startTime: Between(todayStart, todayEnd),
      },
    });

    const upcomingAppointments = await this.appointmentRepository.find({
      where: {
        tenantId,
        startTime: MoreThanOrEqual(new Date()),
      },
      relations: {
        patient: true,
      },
      order: {
        startTime: 'ASC',
      },
      take: 5,
    });

    const mappedUpcoming = upcomingAppointments.map(a => ({
      id: a.id,
      patientName: `${a.patient.firstName} ${a.patient.lastName}`,
      startTime: a.startTime,
      endTime: a.endTime,
      status: a.status,
    }));

    // 3. Monthly Revenue (Only for ADMIN or ORG_OWNER)
    let monthlyRevenue: number | null = null;
    
    if (role === Role.ADMIN || role === Role.ORGANIZATION_OWNER) {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const paymentsThisMonth = await this.paymentRepository.find({
        where: {
          invoice: { tenantId },
          paymentDate: MoreThanOrEqual(monthStart),
        },
        relations: { invoice: true },
      });

      monthlyRevenue = paymentsThisMonth.reduce((sum, p) => sum + Number(p.amount), 0);
    }

    // 4. Mock Trends for Premium Dashboard
    // In a real scenario, we'd query the previous period and calculate the delta.
    const trends = {
      patients: { value: 12.5, isPositive: true },
      appointments: { value: 5.2, isPositive: true },
      revenue: { value: 8.4, isPositive: true },
    };

    return {
      totalPatients,
      appointmentsTodayCount,
      upcomingAppointments: mappedUpcoming,
      monthlyRevenue,
      trends,
    };
  }
}
