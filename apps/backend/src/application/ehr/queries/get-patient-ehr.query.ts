export class GetPatientEhrQuery {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
  ) {}
}
