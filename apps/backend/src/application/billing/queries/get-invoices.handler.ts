import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetInvoicesQuery } from './get-invoices.query';
import { InvoiceEntity } from '../../../infrastructure/database/entities/billing.entity';

@QueryHandler(GetInvoicesQuery)
export class GetInvoicesHandler implements IQueryHandler<GetInvoicesQuery> {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoiceRepository: Repository<InvoiceEntity>,
  ) {}

  async execute(query: GetInvoicesQuery): Promise<any[]> {
    const invoices = await this.invoiceRepository.find({
      where: { tenantId: query.tenantId },
      relations: { 
        patient: true, 
        items: true, 
        payments: true,
        appointment: {
          patientInsurance: {
            plan: {
              insurance: true
            }
          }
        }
      },
      order: { issueDate: 'DESC' },
    });

    return invoices.map(inv => {
      const totalPaid = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      let insuranceName = null;
      if (inv.appointment && inv.appointment.patientInsurance) {
        insuranceName = `${inv.appointment.patientInsurance.plan.insurance.name} - ${inv.appointment.patientInsurance.plan.name}`;
      }
      return {
        id: inv.id,
        patientName: `${inv.patient.firstName} ${inv.patient.lastName}`,
        insuranceName,
        amount: Number(inv.amount),
        totalPaid,
        status: inv.status,
        issueDate: inv.issueDate,
        items: inv.items.map(item => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          totalPrice: Number(item.totalPrice)
        }))
      };
    });
  }
}
