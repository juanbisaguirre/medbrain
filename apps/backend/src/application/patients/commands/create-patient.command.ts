export class CreatePatientCommand {
  constructor(
    public readonly tenantId: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly documentId: string,
    public readonly birthDate: Date,
    public readonly biologicalSex: 'M' | 'F' | 'OTHER',
    public readonly email?: string,
    public readonly phone?: string,
  ) {}
}
