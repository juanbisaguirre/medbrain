export class Patient {
  constructor(
    public id: string,
    public tenantId: string,
    public firstName: string,
    public lastName: string,
    public documentId: string,
    public email: string | null,
    public phone: string | null,
    public birthDate: Date,
    public biologicalSex: 'M' | 'F' | 'OTHER',
    public createdAt: Date,
    public updatedAt: Date,
    public deletedAt?: Date,
  ) {}
}
