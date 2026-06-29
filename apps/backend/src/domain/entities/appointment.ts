export class Appointment {
  constructor(
    public id: string,
    public tenantId: string,
    public patientId: string,
    public professionalId: string,
    public startTime: Date,
    public endTime: Date,
    public reason: string,
    public status: 'SCHEDULED' | 'COMPLETED' | 'CANCELED' | 'NO_SHOW',
    public reminderSentAt: Date | null,
    public createdAt: Date,
    public updatedAt: Date,
  ) {}
}
