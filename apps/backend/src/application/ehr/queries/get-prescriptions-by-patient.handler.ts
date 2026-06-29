import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetPrescriptionsByPatientQuery } from './get-prescriptions-by-patient.query';
import { PrescriptionEntity } from '../../../infrastructure/database/entities/ehr.entity';

@QueryHandler(GetPrescriptionsByPatientQuery)
export class GetPrescriptionsByPatientHandler implements IQueryHandler<GetPrescriptionsByPatientQuery> {
  constructor(
    @InjectRepository(PrescriptionEntity)
    private readonly prescriptionRepository: Repository<PrescriptionEntity>,
  ) {}

  async execute(query: GetPrescriptionsByPatientQuery): Promise<any> {
    const { tenantId, patientId } = query;

    return this.prescriptionRepository.find({
      where: { tenantId, patientId },
      relations: {
        items: true,
        professional: true,
        consultation: true
      },
      order: {
        createdAt: 'DESC'
      }
    });
  }
}
