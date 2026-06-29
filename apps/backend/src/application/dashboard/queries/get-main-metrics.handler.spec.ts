import { Test, TestingModule } from '@nestjs/testing';
import { GetMainMetricsHandler } from './get-main-metrics.handler';
import { PatientEntity } from '../../../infrastructure/database/entities/patient.entity';
import { AppointmentEntity } from '../../../infrastructure/database/entities/appointment.entity';
import { PaymentEntity } from '../../../infrastructure/database/entities/billing.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { GetMainMetricsQuery } from './get-main-metrics.query';
import { Role } from 'shared';

describe('GetMainMetricsHandler', () => {
  let handler: GetMainMetricsHandler;

  const mockPatientRepository = {
    count: jest.fn().mockResolvedValue(10),
  };
  const mockAppointmentRepository = {
    count: jest.fn().mockResolvedValue(5),
    find: jest.fn().mockResolvedValue([
      { id: '1', patient: { firstName: 'John', lastName: 'Doe' }, startTime: new Date(), endTime: new Date(), status: 'CONFIRMED' }
    ]),
  };
  const mockPaymentRepository = {
    find: jest.fn().mockResolvedValue([
      { amount: 100 },
      { amount: 50.5 },
    ]),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetMainMetricsHandler,
        { provide: getRepositoryToken(PatientEntity), useValue: mockPatientRepository },
        { provide: getRepositoryToken(AppointmentEntity), useValue: mockAppointmentRepository },
        { provide: getRepositoryToken(PaymentEntity), useValue: mockPaymentRepository },
      ],
    }).compile();

    handler = module.get<GetMainMetricsHandler>(GetMainMetricsHandler);
  });

  it('should return metrics with revenue for ADMIN', async () => {
    const query = new GetMainMetricsQuery('tenant-1', Role.ADMIN);
    const result = await handler.execute(query);

    expect(result.totalPatients).toBe(10);
    expect(result.appointmentsTodayCount).toBe(5);
    expect(result.upcomingAppointments).toHaveLength(1);
    expect(result.monthlyRevenue).toBe(150.5); // 100 + 50.5
  });

  it('should return metrics WITHOUT revenue for RECEPTIONIST', async () => {
    const query = new GetMainMetricsQuery('tenant-1', Role.RECEPTIONIST);
    const result = await handler.execute(query);

    expect(result.totalPatients).toBe(10);
    expect(result.monthlyRevenue).toBeNull(); // RBAC logic check
  });
});
