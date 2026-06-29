export class GetAppointmentsQuery {
  constructor(
    public readonly tenantId: string,
    public readonly professionalId?: string,
  ) {}
}
