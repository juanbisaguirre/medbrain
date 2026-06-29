import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillingController } from '../../presentation/controllers/billing.controller';
import { GenerateInvoiceFromConsultationHandler } from '../../application/billing/commands/generate-invoice.handler';
import { ProcessPaymentHandler } from '../../application/billing/commands/process-payment.handler';
import { GetInvoicesHandler } from '../../application/billing/queries/get-invoices.handler';
import { InvoiceEntity, PaymentEntity, InvoiceItemEntity } from '../database/entities/billing.entity';
import { ProfessionalProfileEntity } from '../database/entities/professional-profile.entity';
import { ItemEntity } from '../database/entities/inventory.entity';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      InvoiceEntity, 
      PaymentEntity, 
      InvoiceItemEntity, 
      ProfessionalProfileEntity, 
      ItemEntity
    ]),
  ],
  controllers: [BillingController],
  providers: [
    GenerateInvoiceFromConsultationHandler,
    ProcessPaymentHandler,
    GetInvoicesHandler,
  ],
})
export class BillingModule {}
