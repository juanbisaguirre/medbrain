import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BranchEntity, RoomEntity, SpecialtyEntity } from '../database/entities/organization.entity';
import { ProfessionalProfileEntity } from '../database/entities/professional-profile.entity';
import { UserEntity } from '../database/entities/user.entity';
import { OrganizationController } from '../../presentation/controllers/organization.controller';
import { CreateBranchHandler } from '../../application/organization/commands/create-branch.handler';
import { GetBranchesHandler } from '../../application/organization/queries/get-branches.handler';
import { CreateSpecialtyHandler } from '../../application/organization/commands/create-specialty.handler';
import { GetSpecialtiesHandler } from '../../application/organization/queries/get-specialties.handler';
import { CreateRoomHandler } from '../../application/organization/commands/create-room.handler';
import { GetRoomsByBranchHandler } from '../../application/organization/queries/get-rooms-by-branch.handler';
import { ProfessionalsController } from '../../presentation/controllers/professionals.controller';
import { GetProfessionalsHandler } from '../../application/organization/queries/get-professionals.handler';
import { AssignProfessionalSpecialtiesHandler } from '../../application/organization/commands/assign-professional-specialties.handler';
import { AssignProfessionalBranchesHandler } from '../../application/organization/commands/assign-professional-branches.handler';
import { CreateStaffHandler } from '../../application/organization/commands/create-staff.handler';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      BranchEntity,
      RoomEntity,
      SpecialtyEntity,
      ProfessionalProfileEntity,
      UserEntity,
    ]),
  ],
  controllers: [OrganizationController, ProfessionalsController],
  providers: [
    CreateBranchHandler,
    GetBranchesHandler,
    CreateSpecialtyHandler,
    GetSpecialtiesHandler,
    CreateRoomHandler,
    GetRoomsByBranchHandler,
    GetProfessionalsHandler,
    AssignProfessionalSpecialtiesHandler,
    AssignProfessionalBranchesHandler,
    CreateStaffHandler,
  ],
})
export class OrganizationModule {}
