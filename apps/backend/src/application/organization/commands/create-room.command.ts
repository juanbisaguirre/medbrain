export class CreateRoomCommand {
  constructor(
    public readonly tenantId: string,
    public readonly branchId: string,
    public readonly name: string,
    public readonly floor?: string,
  ) {}
}
