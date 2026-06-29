import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetWarehousesQuery } from './get-warehouses.query';
import { WarehouseEntity } from '../../../infrastructure/database/entities/inventory.entity';

@QueryHandler(GetWarehousesQuery)
export class GetWarehousesHandler implements IQueryHandler<GetWarehousesQuery> {
  constructor(
    @InjectRepository(WarehouseEntity)
    private readonly warehouseRepository: Repository<WarehouseEntity>,
  ) {}

  async execute(query: GetWarehousesQuery): Promise<WarehouseEntity[]> {
    return this.warehouseRepository.find({
      where: { tenantId: query.tenantId },
      order: { name: 'ASC' }
    });
  }
}
