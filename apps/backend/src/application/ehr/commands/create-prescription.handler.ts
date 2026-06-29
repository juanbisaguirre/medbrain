import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePrescriptionCommand } from './create-prescription.command';
import { PrescriptionEntity, PrescriptionItemEntity } from '../../../infrastructure/database/entities/ehr.entity';
import { BadRequestException } from '@nestjs/common';

@CommandHandler(CreatePrescriptionCommand)
export class CreatePrescriptionHandler implements ICommandHandler<CreatePrescriptionCommand> {
  constructor(
    @InjectRepository(PrescriptionEntity)
    private readonly prescriptionRepository: Repository<PrescriptionEntity>,
  ) {}

  async execute(command: CreatePrescriptionCommand): Promise<string> {
    const { tenantId, patientId, consultationId, professionalId, items } = command;

    if (!items || items.length === 0) {
      throw new BadRequestException('Prescription must have at least one item');
    }

    const prescription = this.prescriptionRepository.create({
      tenantId,
      patientId,
      consultationId,
      professionalId,
      date: new Date(),
      items: items.map(item => ({
        medicineName: item.medicineName,
        dosage: item.dosage,
        frequency: item.frequency,
        duration: item.duration,
      }) as PrescriptionItemEntity),
    });

    const saved = await this.prescriptionRepository.save(prescription);
    return saved.id;
  }
}
