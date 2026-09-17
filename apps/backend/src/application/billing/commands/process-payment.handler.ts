import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ProcessPaymentCommand } from './process-payment.command';
import { InvoiceEntity, PaymentEntity } from '../../../infrastructure/database/entities/billing.entity';

@CommandHandler(ProcessPaymentCommand)
export class ProcessPaymentHandler implements ICommandHandler<ProcessPaymentCommand> {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoiceRepository: Repository<InvoiceEntity>,
    @InjectRepository(PaymentEntity)
    private readonly paymentRepository: Repository<PaymentEntity>,
  ) {}

  async execute(command: ProcessPaymentCommand): Promise<string> {
    const { tenantId, invoiceId, amount, paymentMethod } = command;

    const invoice = await this.invoiceRepository.findOne({
      where: { id: invoiceId, tenantId },
      relations: { payments: true },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (invoice.status === 'PAID') {
      throw new BadRequestException('Invoice is already paid');
    }
    if (invoice.status === 'CANCELED') {
      throw new BadRequestException('Invoice is canceled');
    }

    // If the invoice amount is 0, it means it's an open invoice awaiting pricing
    if (Number(invoice.amount) === 0) {
      invoice.amount = amount;
      await this.invoiceRepository.save(invoice);
    }

    // Calculate current total paid
    const totalPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const amountToPay = Number(invoice.amount) - totalPaid;

    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than zero');
    }
    if (amount > amountToPay) {
      throw new BadRequestException('Payment amount exceeds remaining balance');
    }

    const payment = this.paymentRepository.create({
      invoiceId,
      amount,
      paymentMethod,
    });
    await this.paymentRepository.save(payment);

    // Update status if fully paid
    if (totalPaid + amount >= Number(invoice.amount)) {
      invoice.status = 'PAID';
      await this.invoiceRepository.save(invoice);
    }

    return payment.id;
  }
}
