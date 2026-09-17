export class AssignProfessionalSpecialtiesCommand {
  constructor(
    public readonly tenantId: string,
    public readonly professionalId: string,
    public readonly specialtyIds: string[],
  ) {}
}
