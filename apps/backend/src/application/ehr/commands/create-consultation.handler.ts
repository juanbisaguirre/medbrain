import { CommandHandler, ICommandHandler, CommandBus } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { CreateConsultationCommand } from './create-consultation.command';
import { PatientEntity } from '../../../infrastructure/database/entities/patient.entity';
import { MedicalRecordEntity, ConsultationEntity } from '../../../infrastructure/database/entities/ehr.entity';
import { ConsumeStockCommand } from '../../inventory/commands/consume-stock.command';
import { GenerateInvoiceFromConsultationCommand } from '../../billing/commands/generate-invoice.command';

@CommandHandler(CreateConsultationCommand)
export class CreateConsultationHandler implements ICommandHandler<CreateConsultationCommand> {
  constructor(
    @InjectRepository(PatientEntity)
    private readonly patientRepository: Repository<PatientEntity>,
    @InjectRepository(MedicalRecordEntity)
    private readonly medicalRecordRepository: Repository<MedicalRecordEntity>,
    @InjectRepository(ConsultationEntity)
    private readonly consultationRepository: Repository<ConsultationEntity>,
    private readonly commandBus: CommandBus,
  ) {}

  async execute(command: CreateConsultationCommand): Promise<string> {
    const { tenantId, patientId, professionalId, reason, symptoms, diagnosis, treatment, notes, consumedItems } = command;

    const patient = await this.patientRepository.findOne({
      where: { id: patientId, tenantId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const record = await this.medicalRecordRepository.findOne({
      where: { patientId },
    });

    if (!record) {
      throw new NotFoundException('Medical record not found for this patient');
    }

    const consultation = this.consultationRepository.create({
      medicalRecordId: record.id,
      professionalId,
      date: new Date(),
      reason: command.reason,
      symptoms: command.symptoms,
      diagnosis: command.diagnosis,
      treatment: command.treatment,
      notes: command.notes,
    });

    await this.consultationRepository.save(consultation);

    // Process inventory consumption if any
    if (command.consumedItems && command.consumedItems.length > 0) {
      for (const item of command.consumedItems) {
        await this.commandBus.execute(
          new ConsumeStockCommand(
            tenantId,
            item.itemId,
            item.warehouseId,
            item.quantity,
            professionalId,
            `CONSULTATION-${consultation.id}`
          )
        );
      }
    }

    // 3. Trigger Invoice Generation
    await this.commandBus.execute(
      new GenerateInvoiceFromConsultationCommand(
        tenantId,
        patientId,
        professionalId,
        consultation.id,
        consumedItems || []
      )
    );

    return consultation.id;
  }
}
