import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfessionalProfileEntity } from '../../../infrastructure/database/entities/professional-profile.entity';
import { GetProfessionalsQuery } from './get-professionals.query';

@QueryHandler(GetProfessionalsQuery)
export class GetProfessionalsHandler implements IQueryHandler<GetProfessionalsQuery> {
  constructor(
    @InjectRepository(ProfessionalProfileEntity)
    private readonly professionalRepository: Repository<ProfessionalProfileEntity>,
  ) {}

  async execute(query: GetProfessionalsQuery): Promise<any[]> {
    const { tenantId } = query;
    
    // We need to fetch professionals that belong to users in this tenant
    const profiles = await this.professionalRepository.find({
      relations: {
        user: true,
        specialties: true,
        branches: true,
      },
      where: {
        user: { tenantId }
      }
    });

    return profiles.map(p => ({
      id: p.id,
      userId: p.userId,
      firstName: p.user.firstName,
      lastName: p.user.lastName,
      email: p.user.email,
      specialties: p.specialties,
      branches: p.branches,
    }));
  }
}
