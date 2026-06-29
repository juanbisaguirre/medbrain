export class UpdateMedicalRecordCommand {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
    public readonly bloodType?: string,
    public readonly allergies?: string,
    public readonly chronicConditions?: string,
    public readonly familyHistory?: string,
    public readonly surgeries?: string,
  ) {}
}
