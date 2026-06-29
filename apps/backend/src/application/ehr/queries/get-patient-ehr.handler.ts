import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { GetPatientEhrQuery } from './get-patient-ehr.query';
import { PatientEntity } from '../../../infrastructure/database/entities/patient.entity';
import { MedicalRecordEntity, ConsultationEntity } from '../../../infrastructure/database/entities/ehr.entity';

@QueryHandler(GetPatientEhrQuery)
export class GetPatientEhrHandler implements IQueryHandler<GetPatientEhrQuery> {
  constructor(
    @InjectRepository(PatientEntity)
    private readonly patientRepository: Repository<PatientEntity>,
    @InjectRepository(MedicalRecordEntity)
    private readonly medicalRecordRepository: Repository<MedicalRecordEntity>,
    @InjectRepository(ConsultationEntity)
    private readonly consultationRepository: Repository<ConsultationEntity>,
  ) {}

  async execute(query: GetPatientEhrQuery): Promise<any> {
    const { tenantId, patientId } = query;

    // Verify patient belongs to tenant
    const patient = await this.patientRepository.findOne({
      where: { id: patientId, tenantId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const medicalRecord = await this.medicalRecordRepository.findOne({
      where: { patientId },
    });

    let consultations: ConsultationEntity[] = [];
    if (medicalRecord) {
      consultations = await this.consultationRepository.find({
        where: { medicalRecordId: medicalRecord.id },
        order: { date: 'DESC' }, // Newest first
        relations: { professional: true }, // Get doctor info
      });
    }

    return {
      patient,
      medicalRecord,
      consultations: consultations.map(c => ({
        id: c.id,
        date: c.date,
        reason: c.reason,
        symptoms: c.symptoms,
        diagnosis: c.diagnosis,
        treatment: c.treatment,
        notes: c.notes,
        professionalName: c.professional ? c.professional.email : 'Doctor',
      })),
    };
  }
}
