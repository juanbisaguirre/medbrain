import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryController } from './inventory.controller';
import { ConsumeStockHandler } from '../../application/inventory/commands/consume-stock.handler';
import { GetInventoryHandler } from '../../application/inventory/queries/get-inventory.handler';
import { GetWarehousesHandler } from '../../application/inventory/queries/get-warehouses.handler';
import { UpdateItemPriceHandler } from '../../application/inventory/commands/update-item-price.handler';
import { BatchEntity, StockMovementEntity, ItemEntity, WarehouseEntity } from '../database/entities/inventory.entity';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      BatchEntity,
      StockMovementEntity,
      ItemEntity,
      WarehouseEntity,
    ]),
  ],
  controllers: [InventoryController],
  providers: [
    ConsumeStockHandler,
    GetInventoryHandler,
    GetWarehousesHandler,
    UpdateItemPriceHandler,
  ],
})
export class InventoryModule {}
