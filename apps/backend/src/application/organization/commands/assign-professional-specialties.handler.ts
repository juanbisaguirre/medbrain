import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ProfessionalProfileEntity } from '../../../infrastructure/database/entities/professional-profile.entity';
import { SpecialtyEntity } from '../../../infrastructure/database/entities/organization.entity';
import { AssignProfessionalSpecialtiesCommand } from './assign-professional-specialties.command';
import { NotFoundException } from '@nestjs/common';

@CommandHandler(AssignProfessionalSpecialtiesCommand)
export class AssignProfessionalSpecialtiesHandler implements ICommandHandler<AssignProfessionalSpecialtiesCommand> {
  constructor(
    @InjectRepository(ProfessionalProfileEntity)
    private readonly professionalRepository: Repository<ProfessionalProfileEntity>,
    @InjectRepository(SpecialtyEntity)
    private readonly specialtyRepository: Repository<SpecialtyEntity>,
  ) {}

  async execute(command: AssignProfessionalSpecialtiesCommand): Promise<void> {
    const { tenantId, professionalId, specialtyIds } = command;

    const professional = await this.professionalRepository.findOne({ 
      where: { id: professionalId, user: { tenantId } },
      relations: {
        user: true,
      }
    });

    if (!professional) throw new NotFoundException('Professional not found');

    const specialties = await this.specialtyRepository.findBy({
      id: In(specialtyIds),
      tenantId
    });

    professional.specialties = specialties;
    await this.professionalRepository.save(professional);
  }
}
