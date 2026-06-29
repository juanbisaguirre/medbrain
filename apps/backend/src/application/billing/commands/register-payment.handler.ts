import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { RegisterPaymentCommand } from './register-payment.command';
import { InvoiceEntity, PaymentEntity } from '../../../infrastructure/database/entities/billing.entity';

@CommandHandler(RegisterPaymentCommand)
export class RegisterPaymentHandler implements ICommandHandler<RegisterPaymentCommand> {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoiceRepository: Repository<InvoiceEntity>,
    @InjectRepository(PaymentEntity)
    private readonly paymentRepository: Repository<PaymentEntity>,
  ) {}

  async execute(command: RegisterPaymentCommand): Promise<string> {
    const { tenantId, invoiceId, amount, paymentMethod } = command;

    const invoice = await this.invoiceRepository.findOne({
      where: { id: invoiceId, tenantId },
      relations: { payments: true },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    if (invoice.status === 'PAID') {
      throw new BadRequestException('Invoice is already fully paid');
    }

    const currentPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const newTotal = currentPaid + amount;

    const payment = this.paymentRepository.create({
      invoiceId,
      amount,
      paymentMethod,
    });

    await this.paymentRepository.save(payment);

    if (newTotal >= Number(invoice.amount)) {
      invoice.status = 'PAID';
      await this.invoiceRepository.save(invoice);
    }

    return payment.id;
  }
}
