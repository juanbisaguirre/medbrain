import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { HealthInsuranceEntity, HealthInsurancePlanEntity } from './infrastructure/database/entities/insurance.entity';
import { TenantEntity } from './infrastructure/database/entities/tenant.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  
  const tenantRepo = dataSource.getRepository(TenantEntity);
  const insuranceRepo = dataSource.getRepository(HealthInsuranceEntity);
  const planRepo = dataSource.getRepository(HealthInsurancePlanEntity);

  const tenant = await tenantRepo.findOne({ where: {} });
  if (!tenant) {
    console.log('No tenant found. Please register a user first.');
    await app.close();
    return;
  }

  // Seed OSDE
  let osde = await insuranceRepo.findOne({ where: { name: 'OSDE', tenantId: tenant.id } });
  if (!osde) {
    osde = insuranceRepo.create({ name: 'OSDE', code: 'OSDE', tenantId: tenant.id });
    await insuranceRepo.save(osde);
    console.log('Created OSDE');
    
    await planRepo.save(planRepo.create({ insuranceId: osde.id, name: '210' }));
    await planRepo.save(planRepo.create({ insuranceId: osde.id, name: '310' }));
    await planRepo.save(planRepo.create({ insuranceId: osde.id, name: '410' }));
  }

  // Seed Swiss Medical
  let swiss = await insuranceRepo.findOne({ where: { name: 'Swiss Medical', tenantId: tenant.id } });
  if (!swiss) {
    swiss = insuranceRepo.create({ name: 'Swiss Medical', code: 'SMG', tenantId: tenant.id });
    await insuranceRepo.save(swiss);
    console.log('Created Swiss Medical');
    
    await planRepo.save(planRepo.create({ insuranceId: swiss.id, name: 'Docthos' }));
    await planRepo.save(planRepo.create({ insuranceId: swiss.id, name: 'Nubial' }));
  }

  console.log('Seeding complete.');
  await app.close();
}

bootstrap();
