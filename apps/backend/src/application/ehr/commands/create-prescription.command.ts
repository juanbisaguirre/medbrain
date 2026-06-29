export class CreatePrescriptionCommand {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
    public readonly consultationId: string,
    public readonly professionalId: string,
    public readonly items: Array<{
      medicineName: string;
      dosage: string;
      frequency: string;
      duration: string;
    }>
  ) {}
}
