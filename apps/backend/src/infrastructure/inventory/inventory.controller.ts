import { Controller, Post, Get, Patch, Body, Param, UseGuards, Req } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { ConsumeStockCommand } from '../../application/inventory/commands/consume-stock.command';
import { UpdateItemPriceCommand } from '../../application/inventory/commands/update-item-price.handler';
import { GetInventoryQuery } from '../../application/inventory/queries/get-inventory.query';
import { GetWarehousesQuery } from '../../application/inventory/queries/get-warehouses.query';

export class ConsumeStockDto {
  itemId: string;
  warehouseId: string;
  quantity: number;
  referenceDocument?: string;
}

@Controller('inventory')
@UseGuards(AuthGuard('jwt'))
export class InventoryController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('items')
  async getInventory(@Req() req: any) {
    return this.queryBus.execute(new GetInventoryQuery(req.user.tenantId));
  }

  @Patch('items/:id/price')
  async updatePrice(@Req() req: any, @Param('id') id: string, @Body('basePrice') basePrice: number) {
    const tenantId = req.user.tenantId;
    await this.commandBus.execute(new UpdateItemPriceCommand(tenantId, id, basePrice));
    return { message: 'Price updated successfully' };
  }

  @Get('warehouses')
  async getWarehouses(@Req() req: any) {
    return this.queryBus.execute(new GetWarehousesQuery(req.user.tenantId));
  }

  @Post('consume')
  async consumeStock(@Req() req: any, @Body() dto: ConsumeStockDto) {
    const tenantId = req.user.tenantId;
    const userId = req.user.id;

    await this.commandBus.execute(
      new ConsumeStockCommand(
        tenantId,
        dto.itemId,
        dto.warehouseId,
        dto.quantity,
        userId,
        dto.referenceDocument,
      ),
    );

    return { message: 'Stock consumed successfully (FEFO)' };
  }
}
