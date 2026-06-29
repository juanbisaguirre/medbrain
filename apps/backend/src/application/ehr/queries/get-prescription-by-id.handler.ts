import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetPrescriptionByIdQuery } from './get-prescription-by-id.query';
import { PrescriptionEntity } from '../../../infrastructure/database/entities/ehr.entity';
import { NotFoundException } from '@nestjs/common';

@QueryHandler(GetPrescriptionByIdQuery)
export class GetPrescriptionByIdHandler implements IQueryHandler<GetPrescriptionByIdQuery> {
  constructor(
    @InjectRepository(PrescriptionEntity)
    private readonly prescriptionRepository: Repository<PrescriptionEntity>,
  ) {}

  async execute(query: GetPrescriptionByIdQuery): Promise<any> {
    const { tenantId, prescriptionId } = query;

    const prescription = await this.prescriptionRepository.findOne({
      where: { id: prescriptionId, tenantId },
      relations: {
        items: true,
        professional: true,
        patient: true,
        consultation: true
      }
    });

    if (!prescription) {
      throw new NotFoundException('Prescription not found');
    }

    return prescription;
  }
}
