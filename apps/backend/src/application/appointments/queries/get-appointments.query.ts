export class GetAppointmentsQuery {
  constructor(
    public readonly tenantId: string,
    public readonly professionalId?: string,
    public readonly branchId?: string,
    public readonly date?: Date,
  ) {}
}
