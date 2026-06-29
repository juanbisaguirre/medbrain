export class GetPrescriptionByIdQuery {
  constructor(public readonly tenantId: string, public readonly prescriptionId: string) {}
}
