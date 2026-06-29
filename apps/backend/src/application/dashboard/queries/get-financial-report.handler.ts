import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetFinancialReportQuery } from './get-financial-report.query';
import { InvoiceEntity, PaymentEntity } from '../../../infrastructure/database/entities/billing.entity';

@QueryHandler(GetFinancialReportQuery)
export class GetFinancialReportHandler implements IQueryHandler<GetFinancialReportQuery> {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoiceRepository: Repository<InvoiceEntity>,
    @InjectRepository(PaymentEntity)
    private readonly paymentRepository: Repository<PaymentEntity>,
  ) {}

  async execute(query: GetFinancialReportQuery): Promise<any> {
    const { tenantId } = query;

    // 1. Total Debt (Sum of all PENDING amounts minus what was already paid on them)
    const pendingInvoices = await this.invoiceRepository.find({
      where: { tenantId, status: 'PENDING' },
      relations: { payments: true }
    });

    let pendingDebt = 0;
    pendingInvoices.forEach(inv => {
      const paidSoFar = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      pendingDebt += (Number(inv.amount) - paidSoFar);
    });

    // 2. Payments by method (all time or current month)
    const allPayments = await this.paymentRepository.find({
      where: { invoice: { tenantId } },
      relations: { invoice: true }
    });

    const paymentMethodsStats = [
      { name: 'Efectivo', value: 0 },
      { name: 'T. Crédito', value: 0 },
      { name: 'T. Débito', value: 0 },
      { name: 'Transferencia', value: 0 },
    ];

    allPayments.forEach(p => {
      const amount = Number(p.amount);
      if (p.paymentMethod === 'CASH') paymentMethodsStats[0].value += amount;
      else if (p.paymentMethod === 'CREDIT_CARD') paymentMethodsStats[1].value += amount;
      else if (p.paymentMethod === 'DEBIT_CARD') paymentMethodsStats[2].value += amount;
      else if (p.paymentMethod === 'TRANSFER') paymentMethodsStats[3].value += amount;
    });

    // 3. Monthly Revenue (Last 6 months)
    const monthlyRevenue = [];
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthName = d.toLocaleString('es-ES', { month: 'short' });
      
      const nextMonth = new Date(today.getFullYear(), today.getMonth() - i + 1, 1);
      
      const paymentsInMonth = allPayments.filter(p => {
        const pDate = new Date(p.paymentDate);
        return pDate >= d && pDate < nextMonth;
      });

      const total = paymentsInMonth.reduce((sum, p) => sum + Number(p.amount), 0);
      monthlyRevenue.push({ month: monthName, total });
    }

    return {
      pendingDebt,
      paymentMethodsStats,
      monthlyRevenue,
    };
  }
}
