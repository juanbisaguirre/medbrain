import { Role } from 'shared';

export class User {
  constructor(
    public id: string,
    public tenantId: string,
    public email: string,
    public passwordHash: string,
    public role: Role,
    public createdAt: Date,
    public updatedAt: Date,
    public hashedRefreshToken?: string,
    public deletedAt?: Date,
  ) {}
}
