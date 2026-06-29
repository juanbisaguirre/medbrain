import { DataSource } from 'typeorm';
import { TenantEntity } from './src/infrastructure/database/entities/tenant.entity';
import { UserEntity } from './src/infrastructure/database/entities/user.entity';
import { AuditLogEntity } from './src/infrastructure/database/entities/audit-log.entity';
import { ProfessionalProfileEntity } from './src/infrastructure/database/entities/professional-profile.entity';
import { PatientEntity } from './src/infrastructure/database/entities/patient.entity';
import { MedicalRecordEntity, ConsultationEntity, PrescriptionEntity, PrescriptionItemEntity } from './src/infrastructure/database/entities/ehr.entity';
import { AppointmentEntity } from './src/infrastructure/database/entities/appointment.entity';
import { InvoiceEntity, PaymentEntity, InvoiceItemEntity } from './src/infrastructure/database/entities/billing.entity';
import { BranchEntity, RoomEntity, SpecialtyEntity } from './src/infrastructure/database/entities/organization.entity';
import { HealthInsuranceEntity, HealthInsurancePlanEntity, PatientInsuranceEntity } from './src/infrastructure/database/entities/insurance.entity';
import { WarehouseEntity, ItemEntity, BatchEntity, StockMovementEntity } from './src/infrastructure/database/entities/inventory.entity';
import { NotificationLogEntity } from './src/infrastructure/database/entities/notification-log.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5434', 10),
  username: process.env.DB_USERNAME || 'admin',
  password: process.env.DB_PASSWORD || 'adminpassword',
  database: process.env.DB_NAME || 'gesmedico',
  entities: [
    TenantEntity, 
    UserEntity, 
    AuditLogEntity, 
    ProfessionalProfileEntity, 
    PatientEntity, 
    MedicalRecordEntity, 
    ConsultationEntity, 
    PrescriptionEntity,
    PrescriptionItemEntity,
    AppointmentEntity, 
    InvoiceEntity, 
    PaymentEntity,
    InvoiceItemEntity,
    BranchEntity,
    RoomEntity,
    SpecialtyEntity,
    HealthInsuranceEntity,
    HealthInsurancePlanEntity,
    PatientInsuranceEntity,
    WarehouseEntity,
    ItemEntity,
    BatchEntity,
    StockMovementEntity,
    NotificationLogEntity
  ],
  migrations: ['src/infrastructure/database/migrations/*.ts'],
  synchronize: false,
});
