import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ProfessionalProfileEntity } from '../../../infrastructure/database/entities/professional-profile.entity';
import { BranchEntity } from '../../../infrastructure/database/entities/organization.entity';
import { AssignProfessionalBranchesCommand } from './assign-professional-branches.command';
import { NotFoundException } from '@nestjs/common';

@CommandHandler(AssignProfessionalBranchesCommand)
export class AssignProfessionalBranchesHandler implements ICommandHandler<AssignProfessionalBranchesCommand> {
  constructor(
    @InjectRepository(ProfessionalProfileEntity)
    private readonly professionalRepository: Repository<ProfessionalProfileEntity>,
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
  ) {}

  async execute(command: AssignProfessionalBranchesCommand): Promise<void> {
    const { tenantId, professionalId, branchIds } = command;

    const professional = await this.professionalRepository.findOne({ 
      where: { id: professionalId, user: { tenantId } },
      relations: {
        user: true,
      }
    });

    if (!professional) throw new NotFoundException('Professional not found');

    const branches = await this.branchRepository.findBy({
      id: In(branchIds),
      tenantId
    });

    professional.branches = branches;
    await this.professionalRepository.save(professional);
  }
}
