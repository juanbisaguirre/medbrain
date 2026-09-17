import { Role } from 'shared';

export class CreateStaffCommand {
  constructor(
    public readonly tenantId: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly email: string,
    public readonly passwordPlain: string,
    public readonly role: Role,
  ) {}
}
