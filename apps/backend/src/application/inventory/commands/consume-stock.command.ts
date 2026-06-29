export class ConsumeStockCommand {
  constructor(
    public readonly tenantId: string,
    public readonly itemId: string,
    public readonly warehouseId: string,
    public readonly quantity: number,
    public readonly performedById: string,
    public readonly referenceDocument?: string,
  ) {}
}
