import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetSpecialtiesQuery } from './get-specialties.query';
import { SpecialtyEntity } from '../../../infrastructure/database/entities/organization.entity';

@QueryHandler(GetSpecialtiesQuery)
export class GetSpecialtiesHandler implements IQueryHandler<GetSpecialtiesQuery> {
  constructor(
    @InjectRepository(SpecialtyEntity)
    private readonly specialtyRepository: Repository<SpecialtyEntity>,
  ) {}

  async execute(query: GetSpecialtiesQuery): Promise<SpecialtyEntity[]> {
    return this.specialtyRepository.find({
      where: { tenantId: query.tenantId },
    });
  }
}
