export class AuditLog {
  constructor(
    public id: string,
    public tenantId: string,
    public userId: string,
    public action: string,
    public entityName: string,
    public entityId: string,
    public previousValue: string | null,
    public newValue: string | null,
    public ipAddress: string,
    public createdAt: Date,
  ) {}
}
