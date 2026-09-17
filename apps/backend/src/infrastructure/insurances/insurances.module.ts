import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthInsuranceEntity, HealthInsurancePlanEntity, PatientInsuranceEntity } from '../database/entities/insurance.entity';
import { InsurancesController } from '../../presentation/controllers/insurances.controller';
import { CreateInsuranceHandler } from '../../application/insurances/commands/create-insurance.handler';
import { GetInsurancesHandler } from '../../application/insurances/queries/get-insurances.handler';
import { GetInsurancePlansHandler } from '../../application/insurances/queries/get-insurance-plans.handler';

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([
      HealthInsuranceEntity,
      HealthInsurancePlanEntity,
      PatientInsuranceEntity
    ]),
  ],
  controllers: [InsurancesController],
  providers: [
    CreateInsuranceHandler,
    GetInsurancesHandler,
    GetInsurancePlansHandler,
  ],
})
export class InsurancesModule {}
