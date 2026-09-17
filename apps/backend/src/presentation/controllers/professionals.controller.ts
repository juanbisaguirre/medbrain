import { Controller, Get, Patch, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../infrastructure/auth/guards/roles.guard';
import { Roles } from '../../infrastructure/auth/decorators/roles.decorator';
import { Role } from 'shared';
import { GetProfessionalsQuery } from '../../application/organization/queries/get-professionals.query';
import { AssignProfessionalSpecialtiesCommand } from '../../application/organization/commands/assign-professional-specialties.command';
import { AssignProfessionalBranchesCommand } from '../../application/organization/commands/assign-professional-branches.command';
import { CreateStaffCommand } from '../../application/organization/commands/create-staff.command';

@Controller('professionals')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ProfessionalsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER, Role.RECEPTIONIST)
  async getProfessionals(@Req() req: any) {
    return this.queryBus.execute(new GetProfessionalsQuery(req.user.tenantId));
  }

  @Patch(':id/specialties')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async updateSpecialties(@Req() req: any, @Param('id') id: string, @Body('specialtyIds') specialtyIds: string[]) {
    await this.commandBus.execute(
      new AssignProfessionalSpecialtiesCommand(req.user.tenantId, id, specialtyIds)
    );
    return { success: true };
  }

  @Patch(':id/branches')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async updateBranches(@Req() req: any, @Param('id') id: string, @Body('branchIds') branchIds: string[]) {
    await this.commandBus.execute(
      new AssignProfessionalBranchesCommand(req.user.tenantId, id, branchIds)
    );
    return { success: true };
  }

  @Post('staff')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async createStaff(@Req() req: any, @Body() body: any) {
    const userId = await this.commandBus.execute(
      new CreateStaffCommand(
        req.user.tenantId,
        body.firstName,
        body.lastName,
        body.email,
        body.passwordPlain,
        body.role
      )
    );
    return { success: true, userId };
  }
}
