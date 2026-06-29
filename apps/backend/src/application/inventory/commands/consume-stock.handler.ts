import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ConsumeStockCommand } from './consume-stock.command';
import { BatchEntity, StockMovementEntity } from '../../../infrastructure/database/entities/inventory.entity';

@Injectable()
@CommandHandler(ConsumeStockCommand)
export class ConsumeStockHandler implements ICommandHandler<ConsumeStockCommand> {
  constructor(private readonly dataSource: DataSource) {}

  async execute(command: ConsumeStockCommand): Promise<void> {
    const { tenantId, itemId, warehouseId, quantity, performedById, referenceDocument } = command;

    if (quantity <= 0) {
      throw new BadRequestException('Quantity must be greater than zero');
    }

    // Run within a transaction to guarantee consistency
    await this.dataSource.transaction(async (manager) => {
      // 1. Fetch available batches ordered by expiration date (FEFO)
      // Using pessimistic write lock to prevent race conditions during consumption
      const batches = await manager
        .createQueryBuilder(BatchEntity, 'batch')
        .where('batch.tenantId = :tenantId', { tenantId })
        .andWhere('batch.itemId = :itemId', { itemId })
        .andWhere('batch.warehouseId = :warehouseId', { warehouseId })
        .andWhere('batch.currentQuantity > 0')
        .orderBy('batch.expirationDate', 'ASC')
        .setLock('pessimistic_write')
        .getMany();

      // 2. Validate total quantity available
      const totalAvailable = batches.reduce((sum, batch) => sum + batch.currentQuantity, 0);
      if (totalAvailable < quantity) {
        throw new BadRequestException(`Insufficient stock. Available: ${totalAvailable}, Requested: ${quantity}`);
      }

      // 3. Deduct stock across batches (FEFO strategy)
      let remainingToDeduct = quantity;
      
      for (const batch of batches) {
        if (remainingToDeduct <= 0) break;

        const deductAmount = Math.min(batch.currentQuantity, remainingToDeduct);
        batch.currentQuantity -= deductAmount;
        remainingToDeduct -= deductAmount;

        // Save updated batch
        await manager.save(BatchEntity, batch);

        // 4. Create StockMovement entry
        const movement = manager.create(StockMovementEntity, {
          batchId: batch.id,
          movementType: 'OUT',
          quantity: deductAmount, // Will be recorded as positive, but 'OUT' indicates deduction
          performedById: performedById,
          referenceDocument: referenceDocument,
        });

        await manager.save(StockMovementEntity, movement);
      }
    });
  }
}
