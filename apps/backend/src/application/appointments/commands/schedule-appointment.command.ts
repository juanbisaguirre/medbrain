export class ScheduleAppointmentCommand {
  constructor(
    public readonly tenantId: string,
    public readonly patientId: string,
    public readonly professionalId: string,
    public readonly startTime: Date,
    public readonly reason: string,
  ) {}
}
