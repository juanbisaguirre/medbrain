import { Controller, Post, Get, Body, Req, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../infrastructure/auth/guards/roles.guard';
import { Roles } from '../../infrastructure/auth/decorators/roles.decorator';
import { Role } from 'shared';
import { CreateBranchCommand } from '../../application/organization/commands/create-branch.command';
import { GetBranchesQuery } from '../../application/organization/queries/get-branches.query';
import { CreateSpecialtyCommand } from '../../application/organization/commands/create-specialty.command';
import { GetSpecialtiesQuery } from '../../application/organization/queries/get-specialties.query';

@Controller('organization')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class OrganizationController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('branches')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async createBranch(@Req() req: any, @Body() body: any) {
    return this.commandBus.execute(
      new CreateBranchCommand(req.user.tenantId, body.name, body.address, body.phone)
    );
  }

  @Get('branches')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER, Role.RECEPTIONIST, Role.PROFESSIONAL)
  async getBranches(@Req() req: any) {
    return this.queryBus.execute(new GetBranchesQuery(req.user.tenantId));
  }

  @Post('specialties')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async createSpecialty(@Req() req: any, @Body() body: any) {
    return this.commandBus.execute(
      new CreateSpecialtyCommand(req.user.tenantId, body.name, body.description)
    );
  }

  @Get('specialties')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER, Role.RECEPTIONIST, Role.PROFESSIONAL)
  async getSpecialties(@Req() req: any) {
    return this.queryBus.execute(new GetSpecialtiesQuery(req.user.tenantId));
  }
}
