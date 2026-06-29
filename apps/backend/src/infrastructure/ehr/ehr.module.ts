import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientEntity } from '../database/entities/patient.entity';
import { MedicalRecordEntity, ConsultationEntity, PrescriptionEntity, PrescriptionItemEntity } from '../database/entities/ehr.entity';
import { EhrController } from '../../presentation/controllers/ehr.controller';
import { GetPatientEhrHandler } from '../../application/ehr/queries/get-patient-ehr.handler';
import { UpdateMedicalRecordHandler } from '../../application/ehr/commands/update-medical-record.handler';
import { CreateConsultationHandler } from '../../application/ehr/commands/create-consultation.handler';
import { CreatePrescriptionHandler } from '../../application/ehr/commands/create-prescription.handler';
import { GetPrescriptionsByPatientHandler } from '../../application/ehr/queries/get-prescriptions-by-patient.handler';
import { GetPrescriptionByIdHandler } from '../../application/ehr/queries/get-prescription-by-id.handler';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      PatientEntity, 
      MedicalRecordEntity, 
      ConsultationEntity, 
      PrescriptionEntity, 
      PrescriptionItemEntity
    ]),
  ],
  controllers: [EhrController],
  providers: [
    GetPatientEhrHandler, 
    UpdateMedicalRecordHandler, 
    CreateConsultationHandler,
    CreatePrescriptionHandler,
    GetPrescriptionsByPatientHandler,
    GetPrescriptionByIdHandler
  ],
})
export class EhrModule {}
