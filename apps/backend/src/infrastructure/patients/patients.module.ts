import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientEntity } from '../database/entities/patient.entity';
import { MedicalRecordEntity } from '../database/entities/ehr.entity';
import { PatientsController } from '../../presentation/controllers/patients.controller';
import { CreatePatientHandler } from '../../application/patients/commands/create-patient.handler';
import { GetPatientsHandler } from '../../application/patients/queries/get-patients.handler';

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([PatientEntity, MedicalRecordEntity])],
  controllers: [PatientsController],
  providers: [CreatePatientHandler, GetPatientsHandler],
})
export class PatientsModule {}
