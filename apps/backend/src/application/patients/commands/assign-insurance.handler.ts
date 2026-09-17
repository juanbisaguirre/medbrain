import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssignInsuranceCommand } from './assign-insurance.command';
import { PatientInsuranceEntity } from '../../../infrastructure/database/entities/insurance.entity';
import { PatientEntity } from '../../../infrastructure/database/entities/patient.entity';
import { NotFoundException } from '@nestjs/common';

@CommandHandler(AssignInsuranceCommand)
export class AssignInsuranceHandler implements ICommandHandler<AssignInsuranceCommand> {
  constructor(
    @InjectRepository(PatientInsuranceEntity)
    private readonly patientInsuranceRepo: Repository<PatientInsuranceEntity>,
    @InjectRepository(PatientEntity)
    private readonly patientRepo: Repository<PatientEntity>,
  ) {}

  async execute(command: AssignInsuranceCommand): Promise<string> {
    const { tenantId, patientId, planId, affiliateNumber, isPrimary } = command;

    const patient = await this.patientRepo.findOne({
      where: { id: patientId, tenantId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    if (isPrimary) {
      // Set all other insurances to not primary
      await this.patientInsuranceRepo.update(
        { patientId },
        { isPrimary: false }
      );
    }

    const patientInsurance = this.patientInsuranceRepo.create({
      patientId,
      planId,
      affiliateNumber,
      isPrimary,
    });

    await this.patientInsuranceRepo.save(patientInsurance);

    return patientInsurance.id;
  }
}
