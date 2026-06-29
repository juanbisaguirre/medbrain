import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConflictException } from '@nestjs/common';
import { CreatePatientCommand } from './create-patient.command';
import { PatientEntity } from '../../../infrastructure/database/entities/patient.entity';
import { MedicalRecordEntity } from '../../../infrastructure/database/entities/ehr.entity';

@CommandHandler(CreatePatientCommand)
export class CreatePatientHandler implements ICommandHandler<CreatePatientCommand> {
  constructor(
    @InjectRepository(PatientEntity)
    private readonly patientRepository: Repository<PatientEntity>,
    @InjectRepository(MedicalRecordEntity)
    private readonly medicalRecordRepository: Repository<MedicalRecordEntity>,
  ) {}

  async execute(command: CreatePatientCommand): Promise<string> {
    const { tenantId, documentId } = command;

    const existing = await this.patientRepository.findOne({
      where: { tenantId, documentId },
    });

    if (existing) {
      throw new ConflictException('A patient with this document ID already exists in this clinic.');
    }

    const patient = this.patientRepository.create({
      tenantId: command.tenantId,
      firstName: command.firstName,
      lastName: command.lastName,
      documentId: command.documentId,
      birthDate: command.birthDate,
      biologicalSex: command.biologicalSex,
      email: command.email,
      phone: command.phone,
    });

    const savedPatient = await this.patientRepository.save(patient);

    // Auto-create empty medical record
    const emptyRecord = this.medicalRecordRepository.create({
      patientId: savedPatient.id,
    });
    await this.medicalRecordRepository.save(emptyRecord);

    return savedPatient.id;
  }
}
