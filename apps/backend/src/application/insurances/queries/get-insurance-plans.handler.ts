import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetInsurancePlansQuery } from './get-insurance-plans.query';
import { HealthInsurancePlanEntity } from '../../../infrastructure/database/entities/insurance.entity';

@QueryHandler(GetInsurancePlansQuery)
export class GetInsurancePlansHandler implements IQueryHandler<GetInsurancePlansQuery> {
  constructor(
    @InjectRepository(HealthInsurancePlanEntity)
    private readonly repo: Repository<HealthInsurancePlanEntity>,
  ) {}

  async execute(query: GetInsurancePlansQuery): Promise<any> {
    return this.repo.find({
      where: { insuranceId: query.insuranceId },
      order: { name: 'ASC' },
    });
  }
}
