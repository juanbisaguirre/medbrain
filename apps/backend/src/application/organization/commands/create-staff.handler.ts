import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CreateStaffCommand } from './create-staff.command';
import { UserEntity } from '../../../infrastructure/database/entities/user.entity';
import { ProfessionalProfileEntity } from '../../../infrastructure/database/entities/professional-profile.entity';
import { Role } from 'shared';
import { BadRequestException } from '@nestjs/common';

@CommandHandler(CreateStaffCommand)
export class CreateStaffHandler implements ICommandHandler<CreateStaffCommand> {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(ProfessionalProfileEntity)
    private readonly professionalRepository: Repository<ProfessionalProfileEntity>,
  ) {}

  async execute(command: CreateStaffCommand): Promise<string> {
    const { tenantId, firstName, lastName, email, passwordPlain, role } = command;

    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(passwordPlain, salt);

    const user = this.userRepository.create({
      tenantId,
      firstName,
      lastName,
      email,
      passwordHash,
      role,
    });
    
    await this.userRepository.save(user);

    // If role is PROFESSIONAL, auto-create a professional profile
    if (role === Role.PROFESSIONAL || role === Role.ADMIN || role === Role.ORGANIZATION_OWNER) {
      const profile = this.professionalRepository.create({
        userId: user.id,
      });
      await this.professionalRepository.save(profile);
    }

    return user.id;
  }
}
