import { Role } from 'shared';

export class GetMainMetricsQuery {
  constructor(
    public readonly tenantId: string,
    public readonly role: Role,
  ) {}
}
