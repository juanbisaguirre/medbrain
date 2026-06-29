export class CreateConsultationCommand {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
    public readonly professionalId: string,
    public readonly reason: string,
    public readonly symptoms: string,
    public readonly diagnosis: string,
    public readonly treatment: string,
    public readonly notes?: string,
    public readonly consumedItems?: { itemId: string, warehouseId: string, quantity: number }[],
  ) {}
}
