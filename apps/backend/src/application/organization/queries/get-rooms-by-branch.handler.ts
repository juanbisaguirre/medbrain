import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoomEntity, BranchEntity } from '../../../infrastructure/database/entities/organization.entity';
import { GetRoomsByBranchQuery } from './get-rooms-by-branch.query';
import { NotFoundException } from '@nestjs/common';

@QueryHandler(GetRoomsByBranchQuery)
export class GetRoomsByBranchHandler implements IQueryHandler<GetRoomsByBranchQuery> {
  constructor(
    @InjectRepository(RoomEntity)
    private readonly roomRepository: Repository<RoomEntity>,
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
  ) {}

  async execute(query: GetRoomsByBranchQuery): Promise<RoomEntity[]> {
    const { tenantId, branchId } = query;
    
    const branch = await this.branchRepository.findOne({ where: { id: branchId, tenantId } });
    if (!branch) {
      throw new NotFoundException('Branch not found for this tenant');
    }

    return this.roomRepository.find({
      where: { branchId },
      order: { name: 'ASC' },
    });
  }
}
