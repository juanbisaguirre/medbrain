export class AssignInsuranceCommand {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
    public readonly planId: string,
    public readonly affiliateNumber: string,
    public readonly isPrimary: boolean = true,
  ) {}
}
