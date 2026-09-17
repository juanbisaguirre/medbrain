export class GetDailyCashRegisterQuery {
  constructor(
    public readonly tenantId: string,
    public readonly date: Date,
  ) {}
}
