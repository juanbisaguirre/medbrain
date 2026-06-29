import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInsuranceCommand } from './create-insurance.command';
import { HealthInsuranceEntity } from '../../../infrastructure/database/entities/insurance.entity';

@CommandHandler(CreateInsuranceCommand)
export class CreateInsuranceHandler implements ICommandHandler<CreateInsuranceCommand> {
  constructor(
    @InjectRepository(HealthInsuranceEntity)
    private readonly insuranceRepository: Repository<HealthInsuranceEntity>,
  ) {}

  async execute(command: CreateInsuranceCommand): Promise<string> {
    const insurance = this.insuranceRepository.create({
      tenantId: command.tenantId,
      name: command.name,
      code: command.code,
    });

    const saved = await this.insuranceRepository.save(insurance);
    return saved.id;
  }
}
