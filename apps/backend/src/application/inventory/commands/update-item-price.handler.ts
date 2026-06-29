import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { ItemEntity } from '../../../infrastructure/database/entities/inventory.entity';

export class UpdateItemPriceCommand {
  constructor(
    public readonly tenantId: string,
    public readonly itemId: string,
    public readonly basePrice: number,
  ) {}
}

@CommandHandler(UpdateItemPriceCommand)
export class UpdateItemPriceHandler implements ICommandHandler<UpdateItemPriceCommand> {
  constructor(
    @InjectRepository(ItemEntity)
    private readonly itemRepository: Repository<ItemEntity>,
  ) {}

  async execute(command: UpdateItemPriceCommand): Promise<void> {
    const { tenantId, itemId, basePrice } = command;
    const item = await this.itemRepository.findOne({ where: { id: itemId, tenantId } });
    if (!item) throw new NotFoundException('Item not found');
    
    item.basePrice = basePrice;
    await this.itemRepository.save(item);
  }
}
