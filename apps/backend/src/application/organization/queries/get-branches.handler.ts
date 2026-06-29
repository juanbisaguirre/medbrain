import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetBranchesQuery } from './get-branches.query';
import { BranchEntity } from '../../../infrastructure/database/entities/organization.entity';

@QueryHandler(GetBranchesQuery)
export class GetBranchesHandler implements IQueryHandler<GetBranchesQuery> {
  constructor(
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
  ) {}

  async execute(query: GetBranchesQuery): Promise<BranchEntity[]> {
    return this.branchRepository.find({
      where: { tenantId: query.tenantId, isActive: true },
      relations: { rooms: true },
    });
  }
}
