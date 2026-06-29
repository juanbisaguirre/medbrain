import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InvoiceEntity, InvoiceItemEntity } from '../../../infrastructure/database/entities/billing.entity';
import { ProfessionalProfileEntity } from '../../../infrastructure/database/entities/professional-profile.entity';
import { ItemEntity } from '../../../infrastructure/database/entities/inventory.entity';
import { GenerateInvoiceFromConsultationCommand } from './generate-invoice.command';

@CommandHandler(GenerateInvoiceFromConsultationCommand)
export class GenerateInvoiceFromConsultationHandler implements ICommandHandler<GenerateInvoiceFromConsultationCommand> {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoiceRepository: Repository<InvoiceEntity>,
    @InjectRepository(InvoiceItemEntity)
    private readonly invoiceItemRepository: Repository<InvoiceItemEntity>,
    @InjectRepository(ProfessionalProfileEntity)
    private readonly profileRepository: Repository<ProfessionalProfileEntity>,
    @InjectRepository(ItemEntity)
    private readonly itemRepository: Repository<ItemEntity>,
  ) {}

  async execute(command: GenerateInvoiceFromConsultationCommand): Promise<string> {
    const { tenantId, patientId, professionalId, consultationId, consumedItems } = command;

    // 1. Get Professional Base Price
    const profile = await this.profileRepository.findOne({ where: { userId: professionalId } });
    const consultationBasePrice = profile?.basePrice ? Number(profile.basePrice) : 0;

    // 2. Create Invoice
    const invoice = this.invoiceRepository.create({
      tenantId,
      patientId,
      status: 'PENDING',
      amount: 0, // Will update below
    });
    await this.invoiceRepository.save(invoice);

    let totalAmount = 0;

    // 3. Add Consultation as an Invoice Item
    const consultationItem = this.invoiceItemRepository.create({
      invoiceId: invoice.id,
      description: 'Honorarios Médicos - Consulta',
      quantity: 1,
      unitPrice: consultationBasePrice,
      totalPrice: consultationBasePrice,
    });
    await this.invoiceItemRepository.save(consultationItem);
    totalAmount += consultationBasePrice;

    // 4. Add consumed items as Invoice Items
    for (const consumed of consumedItems) {
      const item = await this.itemRepository.findOne({ where: { id: consumed.itemId } });
      if (item) {
        const itemPrice = item.basePrice ? Number(item.basePrice) : 0;
        const totalItemPrice = itemPrice * consumed.quantity;
        
        const invoiceItem = this.invoiceItemRepository.create({
          invoiceId: invoice.id,
          description: `Insumo: ${item.name}`,
          quantity: consumed.quantity,
          unitPrice: itemPrice,
          totalPrice: totalItemPrice,
        });
        await this.invoiceItemRepository.save(invoiceItem);
        totalAmount += totalItemPrice;
      }
    }

    // 5. Update Invoice Total
    invoice.amount = totalAmount;
    await this.invoiceRepository.save(invoice);

    return invoice.id;
  }
}
