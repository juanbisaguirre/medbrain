import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetPatientsQuery } from './get-patients.query';
import { PatientEntity } from '../../../infrastructure/database/entities/patient.entity';
import { Patient } from '../../../domain/entities/patient';

@QueryHandler(GetPatientsQuery)
export class GetPatientsHandler implements IQueryHandler<GetPatientsQuery> {
  constructor(
    @InjectRepository(PatientEntity)
    private readonly patientRepository: Repository<PatientEntity>,
  ) {}

  async execute(query: GetPatientsQuery): Promise<Patient[]> {
    const { tenantId } = query;
    const entities = await this.patientRepository.find({
      where: { tenantId },
      order: { lastName: 'ASC', firstName: 'ASC' },
    });

    return entities.map(
      (e) =>
        new Patient(
          e.id,
          e.tenantId,
          e.firstName,
          e.lastName,
          e.documentId,
          e.email,
          e.phone,
          e.birthDate,
          e.biologicalSex,
          e.createdAt,
          e.updatedAt,
          e.deletedAt,
        ),
    );
  }
}
