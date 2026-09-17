export class CreateInvoiceCommand {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
    public readonly appointmentId: string | null,
    public readonly amount: number,
    public readonly items?: { description: string; quantity: number; unitPrice: number; }[],
  ) {}
}
