import { Controller, Post, Get, Body, Param, UseGuards, Req } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { ProcessPaymentCommand } from '../../application/billing/commands/process-payment.command';
import { GetInvoicesQuery } from '../../application/billing/queries/get-invoices.query';
import { GetDailyCashRegisterQuery } from '../../application/billing/queries/get-daily-cash-register.query';

@Controller('billing')
@UseGuards(AuthGuard('jwt'))
export class BillingController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('invoices')
  async getInvoices(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetInvoicesQuery(tenantId));
  }

  @Get('daily-summary')
  async getDailySummary(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetDailyCashRegisterQuery(tenantId, new Date()));
  }

  @Post('invoices/:id/payments')
  async processPayment(
    @Req() req: any,
    @Param('id') invoiceId: string,
    @Body('amount') amount: number,
    @Body('paymentMethod') paymentMethod: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'TRANSFER'
  ) {
    const tenantId = req.user.tenantId;
    const paymentId = await this.commandBus.execute(
      new ProcessPaymentCommand(tenantId, invoiceId, amount, paymentMethod)
    );
    return { id: paymentId, message: 'Payment processed successfully' };
  }
}
