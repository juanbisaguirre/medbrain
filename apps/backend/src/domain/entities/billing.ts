export class Invoice {
  constructor(
    public id: string,
    public tenantId: string,
    public patientId: string,
    public appointmentId: string | null,
    public amount: number,
    public status: 'PENDING' | 'PAID' | 'CANCELED',
    public issueDate: Date,
    public createdAt: Date,
    public updatedAt: Date,
  ) {}
}

export class Payment {
  constructor(
    public id: string,
    public invoiceId: string,
    public amount: number,
    public paymentMethod: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'TRANSFER',
    public paymentDate: Date,
    public createdAt: Date,
  ) {}
}
