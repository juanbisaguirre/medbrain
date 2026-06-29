import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetInventoryReportQuery } from './get-inventory-report.query';
import { StockMovementEntity } from '../../../infrastructure/database/entities/inventory.entity';

@QueryHandler(GetInventoryReportQuery)
export class GetInventoryReportHandler implements IQueryHandler<GetInventoryReportQuery> {
  constructor(
    @InjectRepository(StockMovementEntity)
    private readonly stockMovementRepository: Repository<StockMovementEntity>,
  ) {}

  async execute(query: GetInventoryReportQuery): Promise<any> {
    const { tenantId } = query;

    // Fetch all OUT movements for the tenant
    const movements = await this.stockMovementRepository.find({
      where: { 
        movementType: 'OUT',
        batch: { warehouse: { tenantId } }
      },
      relations: {
        batch: { item: true }
      }
    });

    const itemConsumption: Record<string, number> = {};

    movements.forEach(mov => {
      if (mov.batch && mov.batch.item) {
        const itemName = mov.batch.item.name;
        itemConsumption[itemName] = (itemConsumption[itemName] || 0) + mov.quantity;
      }
    });

    const topConsumedItems = Object.entries(itemConsumption)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    return {
      topConsumedItems
    };
  }
}
