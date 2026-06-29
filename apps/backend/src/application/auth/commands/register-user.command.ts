import { Role } from 'shared';

export class RegisterUserCommand {
  constructor(
    public readonly email: string,
    public readonly passwordPlain: string,
    public readonly role: Role,
    public readonly tenantName: string, // Simplified: registering a new user creates a tenant for them for now
  ) {}
}
