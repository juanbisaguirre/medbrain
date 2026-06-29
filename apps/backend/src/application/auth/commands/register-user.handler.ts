import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { RegisterUserCommand } from './register-user.command';
import { UserEntity } from '../../../infrastructure/database/entities/user.entity';
import { TenantEntity } from '../../../infrastructure/database/entities/tenant.entity';

@CommandHandler(RegisterUserCommand)
export class RegisterUserHandler implements ICommandHandler<RegisterUserCommand> {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(TenantEntity)
    private readonly tenantRepository: Repository<TenantEntity>,
  ) {}

  async execute(command: RegisterUserCommand): Promise<string> {
    const { email, passwordPlain, role, tenantName } = command;

    // Check if user exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(passwordPlain, salt);

    // Create Tenant
    const tenant = this.tenantRepository.create({ name: tenantName });
    await this.tenantRepository.save(tenant);

    // Create User
    const user = this.userRepository.create({
      email,
      passwordHash,
      role,
      tenantId: tenant.id,
    });
    await this.userRepository.save(user);

    return user.id;
  }
}
