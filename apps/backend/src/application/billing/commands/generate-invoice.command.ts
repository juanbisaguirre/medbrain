export class GenerateInvoiceFromConsultationCommand {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
    public readonly professionalId: string,
    public readonly consultationId: string,
    public readonly consumedItems: { itemId: string; quantity: number }[],
  ) {}
}
