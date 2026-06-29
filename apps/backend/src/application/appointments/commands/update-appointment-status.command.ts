export class UpdateAppointmentStatusCommand {
  constructor(
    public readonly tenantId: string,
    public readonly appointmentId: string,
    public readonly status: 'SCHEDULED' | 'COMPLETED' | 'CANCELED' | 'NO_SHOW',
  ) {}
}
