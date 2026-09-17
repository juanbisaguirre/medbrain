import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TenantEntity } from './infrastructure/database/entities/tenant.entity';
import { UserEntity } from './infrastructure/database/entities/user.entity';
import { AuditLogEntity } from './infrastructure/database/entities/audit-log.entity';
import { ProfessionalProfileEntity } from './infrastructure/database/entities/professional-profile.entity';
import { PatientEntity } from './infrastructure/database/entities/patient.entity';
import { MedicalRecordEntity, ConsultationEntity } from './infrastructure/database/entities/ehr.entity';
import { AppointmentEntity } from './infrastructure/database/entities/appointment.entity';
import { InvoiceEntity, PaymentEntity, InvoiceItemEntity } from './infrastructure/database/entities/billing.entity';
import { AuthModule } from './infrastructure/auth/auth.module';
import { PatientsModule } from './infrastructure/patients/patients.module';
import { EhrModule } from './infrastructure/ehr/ehr.module';
import { AppointmentsModule } from './infrastructure/appointments/appointments.module';
import { BillingModule } from './infrastructure/billing/billing.module';
import { AuditModule } from './infrastructure/audit/audit.module';
import { DashboardModule } from './infrastructure/dashboard/dashboard.module';
import { OrganizationModule } from './infrastructure/organization/organization.module';
import { InsurancesModule } from './infrastructure/insurances/insurances.module';
import { InventoryModule } from './infrastructure/inventory/inventory.module';
import { WarehouseEntity, ItemEntity, BatchEntity, StockMovementEntity } from './infrastructure/database/entities/inventory.entity';
import { NotificationsModule } from './infrastructure/notifications/notifications.module';

import { SpecialtyEntity, BranchEntity, RoomEntity } from './infrastructure/database/entities/organization.entity';
import { PrescriptionEntity, PrescriptionItemEntity } from './infrastructure/database/entities/ehr.entity';
import { HealthInsuranceEntity, HealthInsurancePlanEntity, PatientInsuranceEntity } from './infrastructure/database/entities/insurance.entity';

import { ScheduleModule } from '@nestjs/schedule';
import { NotificationLogEntity } from './infrastructure/database/entities/notification-log.entity';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    AuditModule,
    CqrsModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5434', 10),
      username: process.env.DB_USERNAME || 'admin',
      password: process.env.DB_PASSWORD || 'adminpassword',
      database: process.env.DB_NAME || 'gesmedico',
      entities: [
        TenantEntity, UserEntity, AuditLogEntity, ProfessionalProfileEntity, 
        PatientEntity, MedicalRecordEntity, ConsultationEntity, AppointmentEntity, 
        InvoiceEntity, PaymentEntity, InvoiceItemEntity, WarehouseEntity, 
        ItemEntity, BatchEntity, StockMovementEntity, SpecialtyEntity, 
        BranchEntity, RoomEntity, PrescriptionEntity, PrescriptionItemEntity,
        NotificationLogEntity, HealthInsuranceEntity, HealthInsurancePlanEntity, PatientInsuranceEntity
      ],
      synchronize: true, // For rapid development
    }),
    AuthModule,
    PatientsModule,
    EhrModule,
    AppointmentsModule,
    BillingModule,
    DashboardModule,
    OrganizationModule,
    InsurancesModule,
    InventoryModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
