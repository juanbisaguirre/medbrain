import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { UpdateMedicalRecordCommand } from './update-medical-record.command';
import { PatientEntity } from '../../../infrastructure/database/entities/patient.entity';
import { MedicalRecordEntity } from '../../../infrastructure/database/entities/ehr.entity';

@CommandHandler(UpdateMedicalRecordCommand)
export class UpdateMedicalRecordHandler implements ICommandHandler<UpdateMedicalRecordCommand> {
  constructor(
    @InjectRepository(PatientEntity)
    private readonly patientRepository: Repository<PatientEntity>,
    @InjectRepository(MedicalRecordEntity)
    private readonly medicalRecordRepository: Repository<MedicalRecordEntity>,
  ) {}

  async execute(command: UpdateMedicalRecordCommand): Promise<void> {
    const { tenantId, patientId } = command;

    // Verify patient belongs to tenant
    const patient = await this.patientRepository.findOne({
      where: { id: patientId, tenantId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const record = await this.medicalRecordRepository.findOne({
      where: { patientId },
    });

    if (!record) {
      throw new NotFoundException('Medical record not found for this patient');
    }

    if (command.bloodType !== undefined) record.bloodType = command.bloodType;
    if (command.allergies !== undefined) record.allergies = command.allergies;
    if (command.chronicConditions !== undefined) record.chronicConditions = command.chronicConditions;
    if (command.familyHistory !== undefined) record.familyHistory = command.familyHistory;
    if (command.surgeries !== undefined) record.surgeries = command.surgeries;

    await this.medicalRecordRepository.save(record);
  }
}
