export class UpdateAppointmentStatusCommand {
  constructor(
    public readonly tenantId: string,
    public readonly appointmentId: string,
    public readonly status: 'SCHEDULED' | 'CONFIRMED' | 'WAITING_ROOM' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED' | 'NO_SHOW',
  ) {}
}
