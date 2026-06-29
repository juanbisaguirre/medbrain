import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { CreatePatientCommand } from '../../application/patients/commands/create-patient.command';
import { GetPatientsQuery } from '../../application/patients/queries/get-patients.query';
import { RolesGuard } from '../../infrastructure/auth/guards/roles.guard';
import { Roles } from '../../infrastructure/auth/decorators/roles.decorator';
import { Role } from 'shared';

@Controller('patients')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(Role.ADMIN, Role.PROFESSIONAL, Role.RECEPTIONIST)
export class PatientsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  async createPatient(
    @Req() req: any,
    @Body()
    body: {
      firstName: string;
      lastName: string;
      documentId: string;
      birthDate: string;
      biologicalSex: 'M' | 'F' | 'OTHER';
      email?: string;
      phone?: string;
    },
  ) {
    const tenantId = req.user.tenantId; // Injected by JwtStrategy
    const patientId = await this.commandBus.execute(
      new CreatePatientCommand(
        tenantId,
        body.firstName,
        body.lastName,
        body.documentId,
        new Date(body.birthDate),
        body.biologicalSex,
        body.email,
        body.phone,
      ),
    );
    return { id: patientId, message: 'Patient created successfully' };
  }

  @Get()
  async getPatients(@Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetPatientsQuery(tenantId));
  }
}
