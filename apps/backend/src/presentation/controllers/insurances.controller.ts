import { Controller, Post, Get, Body, Req, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../infrastructure/auth/guards/roles.guard';
import { Roles } from '../../infrastructure/auth/decorators/roles.decorator';
import { Role } from 'shared';
import { CreateInsuranceCommand } from '../../application/insurances/commands/create-insurance.command';
import { GetInsurancesQuery } from '../../application/insurances/queries/get-insurances.query';

@Controller('insurances')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class InsurancesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async createInsurance(@Req() req: any, @Body() body: any) {
    return this.commandBus.execute(
      new CreateInsuranceCommand(req.user.tenantId, body.name, body.code)
    );
  }

  @Get()
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER, Role.RECEPTIONIST, Role.PROFESSIONAL)
  async getInsurances(@Req() req: any) {
    return this.queryBus.execute(new GetInsurancesQuery(req.user.tenantId));
  }
}
