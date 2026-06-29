export class GetPrescriptionsByPatientQuery {
  constructor(public readonly tenantId: string, public readonly patientId: string) {}
}
