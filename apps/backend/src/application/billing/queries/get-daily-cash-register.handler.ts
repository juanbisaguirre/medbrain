import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { GetDailyCashRegisterQuery } from './get-daily-cash-register.query';
import { PaymentEntity } from '../../../infrastructure/database/entities/billing.entity';

@QueryHandler(GetDailyCashRegisterQuery)
export class GetDailyCashRegisterHandler implements IQueryHandler<GetDailyCashRegisterQuery> {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly paymentRepository: Repository<PaymentEntity>,
  ) {}

  async execute(query: GetDailyCashRegisterQuery): Promise<any> {
    const startOfDay = new Date(query.date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(query.date);
    endOfDay.setHours(23, 59, 59, 999);

    const payments = await this.paymentRepository.find({
      where: {
        paymentDate: Between(startOfDay, endOfDay),
      },
      relations: {
        invoice: true, // we need invoice to check tenantId
      }
    });

    // Filter by tenant
    const tenantPayments = payments.filter(p => p.invoice?.tenantId === query.tenantId);

    const summary = {
      CASH: 0,
      CREDIT_CARD: 0,
      DEBIT_CARD: 0,
      TRANSFER: 0,
      TOTAL: 0,
    };

    tenantPayments.forEach(p => {
      const amount = Number(p.amount);
      summary[p.paymentMethod] += amount;
      summary.TOTAL += amount;
    });

    return summary;
  }
}
