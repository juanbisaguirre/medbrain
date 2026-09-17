import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoomEntity, BranchEntity } from '../../../infrastructure/database/entities/organization.entity';
import { CreateRoomCommand } from './create-room.command';
import { NotFoundException } from '@nestjs/common';

@CommandHandler(CreateRoomCommand)
export class CreateRoomHandler implements ICommandHandler<CreateRoomCommand> {
  constructor(
    @InjectRepository(RoomEntity)
    private readonly roomRepository: Repository<RoomEntity>,
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
  ) {}

  async execute(command: CreateRoomCommand): Promise<string> {
    const { tenantId, branchId, name, floor } = command;

    const branch = await this.branchRepository.findOne({ where: { id: branchId, tenantId } });
    if (!branch) {
      throw new NotFoundException('Branch not found for this tenant');
    }

    const room = this.roomRepository.create({
      branchId,
      name,
      floor,
    });

    await this.roomRepository.save(room);
    return room.id;
  }
}
