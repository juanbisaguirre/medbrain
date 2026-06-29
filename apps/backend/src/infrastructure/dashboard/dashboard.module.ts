import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from '../../presentation/controllers/dashboard.controller';
import { GetMainMetricsHandler } from '../../application/dashboard/queries/get-main-metrics.handler';
import { GetFinancialReportHandler } from '../../application/dashboard/queries/get-financial-report.handler';
import { GetOperationalReportHandler } from '../../application/dashboard/queries/get-operational-report.handler';
import { GetInventoryReportHandler } from '../../application/dashboard/queries/get-inventory-report.handler';
import { PatientEntity } from '../database/entities/patient.entity';
import { AppointmentEntity } from '../database/entities/appointment.entity';
import { PaymentEntity, InvoiceEntity } from '../database/entities/billing.entity';
import { StockMovementEntity } from '../database/entities/inventory.entity';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      PatientEntity, 
      AppointmentEntity, 
      PaymentEntity,
      InvoiceEntity,
      StockMovementEntity
    ]),
  ],
  controllers: [DashboardController],
  providers: [
    GetMainMetricsHandler,
    GetFinancialReportHandler,
    GetOperationalReportHandler,
    GetInventoryReportHandler,
  ],
})
export class DashboardModule {}
