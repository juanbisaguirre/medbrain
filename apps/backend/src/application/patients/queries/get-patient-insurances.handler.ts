import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetPatientInsurancesQuery } from './get-patient-insurances.query';
import { PatientInsuranceEntity } from '../../../infrastructure/database/entities/insurance.entity';

@QueryHandler(GetPatientInsurancesQuery)
export class GetPatientInsurancesHandler implements IQueryHandler<GetPatientInsurancesQuery> {
  constructor(
    @InjectRepository(PatientInsuranceEntity)
    private readonly repo: Repository<PatientInsuranceEntity>,
  ) {}

  async execute(query: GetPatientInsurancesQuery): Promise<any> {
    // We fetch relations so the UI knows the plan and insurance company names
    return this.repo.find({
      where: { patientId: query.patientId },
      relations: {
        plan: {
          insurance: true
        }
      },
      order: { isPrimary: 'DESC' },
    });
  }
}
