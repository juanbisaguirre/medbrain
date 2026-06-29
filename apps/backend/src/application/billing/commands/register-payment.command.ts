export class RegisterPaymentCommand {
  constructor(
    public readonly tenantId: string,
    public readonly invoiceId: string,
    public readonly amount: number,
    public readonly paymentMethod: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'TRANSFER',
  ) {}
}
