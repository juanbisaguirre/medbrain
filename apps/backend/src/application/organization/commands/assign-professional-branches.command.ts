export class AssignProfessionalBranchesCommand {
  constructor(
    public readonly tenantId: string,
    public readonly professionalId: string,
    public readonly branchIds: string[],
  ) {}
}
