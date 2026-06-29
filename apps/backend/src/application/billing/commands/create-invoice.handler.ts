import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInvoiceCommand } from './create-invoice.command';
import { InvoiceEntity } from '../../../infrastructure/database/entities/billing.entity';

@CommandHandler(CreateInvoiceCommand)
export class CreateInvoiceHandler implements ICommandHandler<CreateInvoiceCommand> {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoiceRepository: Repository<InvoiceEntity>,
  ) {}

  async execute(command: CreateInvoiceCommand): Promise<string> {
    const { tenantId, patientId, appointmentId, amount } = command;

    const invoice = this.invoiceRepository.create({
      tenantId,
      patientId,
      appointmentId: appointmentId || null,
      amount,
      status: 'PENDING',
    });

    await this.invoiceRepository.save(invoice);
    return invoice.id;
  }
}
