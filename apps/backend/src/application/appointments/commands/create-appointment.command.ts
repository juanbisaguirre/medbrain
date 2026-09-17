export class CreateAppointmentCommand {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
    public readonly professionalId: string,
    public readonly branchId: string,
    public readonly roomId: string,
    public readonly startTime: Date,
    public readonly endTime: Date,
    public readonly reason: string,
    public readonly patientInsuranceId?: string,
  ) {}
}
