import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSpecialtyCommand } from './create-specialty.command';
import { SpecialtyEntity } from '../../../infrastructure/database/entities/organization.entity';

@CommandHandler(CreateSpecialtyCommand)
export class CreateSpecialtyHandler implements ICommandHandler<CreateSpecialtyCommand> {
  constructor(
    @InjectRepository(SpecialtyEntity)
    private readonly specialtyRepository: Repository<SpecialtyEntity>,
  ) {}

  async execute(command: CreateSpecialtyCommand): Promise<string> {
    const specialty = this.specialtyRepository.create({
      tenantId: command.tenantId,
      name: command.name,
      description: command.description,
    });

    const saved = await this.specialtyRepository.save(specialty);
    return saved.id;
  }
}
