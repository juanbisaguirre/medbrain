import { Controller, Post, Get, Put, Body, UseGuards, Req, Param } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../infrastructure/auth/guards/roles.guard';
import { Roles } from '../../infrastructure/auth/decorators/roles.decorator';
import { Role } from 'shared';
import { GetPatientEhrQuery } from '../../application/ehr/queries/get-patient-ehr.query';
import { UpdateMedicalRecordCommand } from '../../application/ehr/commands/update-medical-record.command';
import { CreateConsultationCommand } from '../../application/ehr/commands/create-consultation.command';
import { CreatePrescriptionCommand } from '../../application/ehr/commands/create-prescription.command';
import { GetPrescriptionsByPatientQuery } from '../../application/ehr/queries/get-prescriptions-by-patient.query';
import { GetPrescriptionByIdQuery } from '../../application/ehr/queries/get-prescription-by-id.query';

@Controller('ehr')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class EhrController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('patients/:id')
  @Roles(Role.ADMIN, Role.PROFESSIONAL, Role.RECEPTIONIST)
  async getEhr(@Req() req: any, @Param('id') patientId: string) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetPatientEhrQuery(tenantId, patientId));
  }

  @Put('patients/:id/record')
  @Roles(Role.ADMIN, Role.PROFESSIONAL)
  async updateRecord(
    @Req() req: any,
    @Param('id') patientId: string,
    @Body() body: any,
  ) {
    const tenantId = req.user.tenantId;
    await this.commandBus.execute(
      new UpdateMedicalRecordCommand(
        tenantId,
        patientId,
        body.bloodType,
        body.allergies,
        body.chronicConditions,
        body.familyHistory,
        body.surgeries,
      ),
    );
    return { message: 'Medical record updated' };
  }

  @Post('patients/:id/consultations')
  @Roles(Role.ADMIN, Role.PROFESSIONAL)
  async createConsultation(
    @Req() req: any,
    @Param('id') patientId: string,
    @Body() body: any,
  ) {
    const tenantId = req.user.tenantId;
    const professionalId = req.user.userId;
    const consultationId = await this.commandBus.execute(
      new CreateConsultationCommand(
        tenantId,
        patientId,
        professionalId,
        body.reason,
        body.symptoms,
        body.diagnosis,
        body.treatment,
        body.notes,
        body.consumedItems,
      ),
    );
    return { id: consultationId, message: 'Consultation recorded' };
  }

  @Post('consultations/:id/prescriptions')
  @Roles(Role.ADMIN, Role.PROFESSIONAL)
  async createPrescription(
    @Req() req: any,
    @Param('id') consultationId: string,
    @Body() body: any,
  ) {
    const tenantId = req.user.tenantId;
    const professionalId = req.user.userId;
    await this.commandBus.execute(
      new CreatePrescriptionCommand(
        tenantId,
        body.patientId,
        consultationId,
        professionalId,
        body.items,
      ),
    );
    return { message: 'Prescription created' };
  }

  @Get('patients/:id/prescriptions')
  @Roles(Role.ADMIN, Role.PROFESSIONAL, Role.PATIENT)
  async getPrescriptions(@Req() req: any, @Param('id') patientId: string) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetPrescriptionsByPatientQuery(tenantId, patientId));
  }

  @Get('prescriptions/:id')
  @Roles(Role.ADMIN, Role.PROFESSIONAL, Role.PATIENT)
  async getPrescriptionById(@Req() req: any, @Param('id') prescriptionId: string) {
    const tenantId = req.user.tenantId;
    return this.queryBus.execute(new GetPrescriptionByIdQuery(tenantId, prescriptionId));
  }
}
