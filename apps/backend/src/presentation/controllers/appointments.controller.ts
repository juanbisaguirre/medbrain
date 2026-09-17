import { Controller, Post, Get, Patch, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { CreateAppointmentCommand } from '../../application/appointments/commands/create-appointment.command';
import { UpdateAppointmentStatusCommand } from '../../application/appointments/commands/update-appointment-status.command';
import { GetAppointmentsQuery } from '../../application/appointments/queries/get-appointments.query';

@Controller('appointments')
@UseGuards(AuthGuard('jwt'))
export class AppointmentsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  async getAppointments(@Req() req: any, @Query('professionalId') professionalId?: string, @Query('branchId') branchId?: string) {
    const tenantId = req.user.tenantId;
    let targetProfessionalId = professionalId;
    if (req.user.role === 'PROFESSIONAL') {
      targetProfessionalId = req.user.userId;
    }
    
    return this.queryBus.execute(new GetAppointmentsQuery(tenantId, targetProfessionalId, branchId));
  }

  @Post()
  async createAppointment(@Req() req: any, @Body() body: any) {
    const tenantId = req.user.tenantId;
    const appointmentId = await this.commandBus.execute(
      new CreateAppointmentCommand(
        tenantId,
        body.patientId,
        body.professionalId,
        body.branchId,
        body.roomId,
        body.startTime,
        body.endTime,
        body.reason,
        body.patientInsuranceId,
      ),
    );
    return { id: appointmentId, message: 'Appointment created successfully' };
  }

  @Patch(':id/status')
  async updateStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body('status') status: 'SCHEDULED' | 'CONFIRMED' | 'WAITING_ROOM' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED' | 'NO_SHOW',
  ) {
    const tenantId = req.user.tenantId;
    await this.commandBus.execute(
      new UpdateAppointmentStatusCommand(tenantId, id, status),
    );
    return { message: 'Status updated' };
  }
}
