import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppointmentsController } from '../../presentation/controllers/appointments.controller';
import { CreateAppointmentHandler } from '../../application/appointments/commands/create-appointment.handler';
import { UpdateAppointmentStatusHandler } from '../../application/appointments/commands/update-appointment-status.handler';
import { GetAppointmentsHandler } from '../../application/appointments/queries/get-appointments.handler';
import { AppointmentEntity } from '../database/entities/appointment.entity';
import { PatientEntity } from '../database/entities/patient.entity';
import { UserEntity } from '../database/entities/user.entity';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([AppointmentEntity, PatientEntity, UserEntity]),
  ],
  controllers: [AppointmentsController],
  providers: [
    CreateAppointmentHandler,
    UpdateAppointmentStatusHandler,
    GetAppointmentsHandler,
  ],
})
export class AppointmentsModule {}
