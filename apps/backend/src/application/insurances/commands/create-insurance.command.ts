export class CreateInsuranceCommand {
  constructor(
    public readonly tenantId: string,
    public readonly name: string,
    public readonly code?: string,
  ) {}
}
