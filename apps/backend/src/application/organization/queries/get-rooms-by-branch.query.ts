export class GetRoomsByBranchQuery {
  constructor(
    public readonly tenantId: string,
    public readonly branchId: string,
  ) {}
}
