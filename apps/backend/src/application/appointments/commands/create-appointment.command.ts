export class CreateAppointmentCommand {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
    public readonly professionalId: string,
    public readonly startTime: Date,
    public readonly endTime: Date,
    public readonly reason: string,
  ) {}
}
