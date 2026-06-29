import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetInsurancesQuery } from './get-insurances.query';
import { HealthInsuranceEntity } from '../../../infrastructure/database/entities/insurance.entity';

@QueryHandler(GetInsurancesQuery)
export class GetInsurancesHandler implements IQueryHandler<GetInsurancesQuery> {
  constructor(
    @InjectRepository(HealthInsuranceEntity)
    private readonly insuranceRepository: Repository<HealthInsuranceEntity>,
  ) {}

  async execute(query: GetInsurancesQuery): Promise<HealthInsuranceEntity[]> {
    return this.insuranceRepository.find({
      where: { tenantId: query.tenantId },
    });
  }
}
