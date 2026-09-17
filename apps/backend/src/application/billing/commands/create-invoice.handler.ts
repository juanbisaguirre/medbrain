import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInvoiceCommand } from './create-invoice.command';
import { InvoiceEntity, InvoiceItemEntity } from '../../../infrastructure/database/entities/billing.entity';

@CommandHandler(CreateInvoiceCommand)
export class CreateInvoiceHandler implements ICommandHandler<CreateInvoiceCommand> {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoiceRepository: Repository<InvoiceEntity>,
    @InjectRepository(InvoiceItemEntity)
    private readonly invoiceItemRepository: Repository<InvoiceItemEntity>,
  ) {}

  async execute(command: CreateInvoiceCommand): Promise<string> {
    const { tenantId, patientId, appointmentId, amount, items } = command;

    const invoice = this.invoiceRepository.create({
      tenantId,
      patientId,
      appointmentId: appointmentId || null,
      amount,
      status: 'PENDING',
    });

    await this.invoiceRepository.save(invoice);

    if (items && items.length > 0) {
      for (const item of items) {
        const invoiceItem = this.invoiceItemRepository.create({
          invoiceId: invoice.id,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.unitPrice * item.quantity,
        });
        await this.invoiceItemRepository.save(invoiceItem);
      }
    } else {
      // Default item
      const invoiceItem = this.invoiceItemRepository.create({
        invoiceId: invoice.id,
        description: 'Atención Médica',
        quantity: 1,
        unitPrice: amount,
        totalPrice: amount,
      });
      await this.invoiceItemRepository.save(invoiceItem);
    }

    return invoice.id;
  }
}
