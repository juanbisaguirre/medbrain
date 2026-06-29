import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BranchEntity, RoomEntity, SpecialtyEntity } from '../database/entities/organization.entity';
import { ProfessionalProfileEntity } from '../database/entities/professional-profile.entity';
import { OrganizationController } from '../../presentation/controllers/organization.controller';
import { CreateBranchHandler } from '../../application/organization/commands/create-branch.handler';
import { GetBranchesHandler } from '../../application/organization/queries/get-branches.handler';
import { CreateSpecialtyHandler } from '../../application/organization/commands/create-specialty.handler';
import { GetSpecialtiesHandler } from '../../application/organization/queries/get-specialties.handler';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      BranchEntity,
      RoomEntity,
      SpecialtyEntity,
      ProfessionalProfileEntity,
    ]),
  ],
  controllers: [OrganizationController],
  providers: [
    CreateBranchHandler,
    GetBranchesHandler,
    CreateSpecialtyHandler,
    GetSpecialtiesHandler,
  ],
})
export class OrganizationModule {}
