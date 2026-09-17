export class GetPatientInsurancesQuery {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
  ) {}
}
