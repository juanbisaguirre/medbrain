import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBranchCommand } from './create-branch.command';
import { BranchEntity } from '../../../infrastructure/database/entities/organization.entity';

@CommandHandler(CreateBranchCommand)
export class CreateBranchHandler implements ICommandHandler<CreateBranchCommand> {
  constructor(
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
  ) {}

  async execute(command: CreateBranchCommand): Promise<string> {
    const branch = this.branchRepository.create({
      tenantId: command.tenantId,
      name: command.name,
      address: command.address,
      phone: command.phone,
      isActive: true,
    });

    const saved = await this.branchRepository.save(branch);
    return saved.id;
  }
}
