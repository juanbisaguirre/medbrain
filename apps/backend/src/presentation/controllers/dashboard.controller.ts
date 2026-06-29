import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../infrastructure/auth/guards/roles.guard';
import { Roles } from '../../infrastructure/auth/decorators/roles.decorator';
import { Role } from 'shared';
import { GetMainMetricsQuery } from '../../application/dashboard/queries/get-main-metrics.query';
import { GetFinancialReportQuery } from '../../application/dashboard/queries/get-financial-report.query';
import { GetOperationalReportQuery } from '../../application/dashboard/queries/get-operational-report.query';
import { GetInventoryReportQuery } from '../../application/dashboard/queries/get-inventory-report.query';

@Controller('dashboard')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class DashboardController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('metrics')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER, Role.RECEPTIONIST, Role.PROFESSIONAL)
  async getMetrics(@Req() req: any) {
    const tenantId = req.user.tenantId;
    const role = req.user.role;
    return this.queryBus.execute(new GetMainMetricsQuery(tenantId, role));
  }

  @Get('reports/financial')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async getFinancialReport(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetFinancialReportQuery(tenantId));
  }

  @Get('reports/operational')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async getOperationalReport(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetOperationalReportQuery(tenantId));
  }

  @Get('reports/inventory')
  @Roles(Role.ADMIN, Role.ORGANIZATION_OWNER)
  async getInventoryReport(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetInventoryReportQuery(tenantId));
  }
}
