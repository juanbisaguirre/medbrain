import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetInventoryQuery } from './get-inventory.query';
import { ItemEntity, BatchEntity } from '../../../infrastructure/database/entities/inventory.entity';

@QueryHandler(GetInventoryQuery)
export class GetInventoryHandler implements IQueryHandler<GetInventoryQuery> {
  constructor(
    @InjectRepository(ItemEntity)
    private readonly itemRepository: Repository<ItemEntity>,
    @InjectRepository(BatchEntity)
    private readonly batchRepository: Repository<BatchEntity>,
  ) {}

  async execute(query: GetInventoryQuery): Promise<any[]> {
    // Fetch all items for the tenant
    const items = await this.itemRepository.find({
      where: { tenantId: query.tenantId },
    });

    // Fetch all batches with currentQuantity > 0 for this tenant
    // We get the warehouse details too to display where the batch is located
    const activeBatches = await this.batchRepository.find({
      where: { item: { tenantId: query.tenantId } },
      relations: { warehouse: true, item: true },
      order: { expirationDate: 'ASC' },
    });

    // Group batches by item
    return items.map(item => {
      const itemBatches = activeBatches.filter(b => b.item.id === item.id && b.currentQuantity > 0);
      const totalStock = itemBatches.reduce((acc, curr) => acc + curr.currentQuantity, 0);

      return {
        id: item.id,
        name: item.name,
        sku: item.sku,
        category: item.category,
        minStockLevel: item.minStockLevel,
        totalStock,
        batches: itemBatches.map(b => ({
          id: b.id,
          batchNumber: b.batchNumber,
          expirationDate: b.expirationDate,
          currentQuantity: b.currentQuantity,
          warehouseName: b.warehouse.name,
          warehouseId: b.warehouse.id,
        })),
      };
    });
  }
}
