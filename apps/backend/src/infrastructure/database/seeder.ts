import { AppDataSource } from '../../../data-source';
import { TenantEntity } from './entities/tenant.entity';
import { UserEntity } from './entities/user.entity';
import { ProfessionalProfileEntity } from './entities/professional-profile.entity';
import { BranchEntity } from './entities/organization.entity';
import { WarehouseEntity, ItemEntity, BatchEntity } from './entities/inventory.entity';
import * as bcrypt from 'bcrypt';
import { Role } from 'shared';

async function seed() {
  await AppDataSource.initialize();
  console.log('Database connected.');

  const tenantRepo = AppDataSource.getRepository(TenantEntity);
  const userRepo = AppDataSource.getRepository(UserEntity);
  const profileRepo = AppDataSource.getRepository(ProfessionalProfileEntity);

  // Check if tenant exists
  let tenant = await tenantRepo.findOne({ where: { name: 'Clínica Central' } });
  if (!tenant) {
    tenant = tenantRepo.create({ name: 'Clínica Central' });
    await tenantRepo.save(tenant);
    console.log('Tenant created:', tenant.name);
  }

  // Check if admin user exists
  let admin = await userRepo.findOne({ where: { email: 'admin@gesmedico.com' } });
  if (!admin) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('admin123', salt);

    admin = userRepo.create({
      email: 'admin@gesmedico.com',
      passwordHash,
      role: Role.ADMIN,
      tenantId: tenant.id,
    });
    await userRepo.save(admin);
    console.log('Admin user created:', admin.email);

    // Create a professional profile for the admin (just in case they act as one)
    const profile = profileRepo.create({
      userId: admin.id,
      specialty: 'Medicina General',
      defaultAppointmentDuration: 30,
      allowsVirtual: true,
      allowsInPerson: true,
    });
    await profileRepo.save(profile);
    console.log('Professional Profile created for admin');
  } else {
    console.log('Seeder already ran before, skipping creation.');
  }

  // Check if warehouse exists
  const warehouseRepo = AppDataSource.getRepository(WarehouseEntity);
  const branchRepo = AppDataSource.getRepository(BranchEntity);
  const itemRepo = AppDataSource.getRepository(ItemEntity);
  const batchRepo = AppDataSource.getRepository(BatchEntity);

  let branch = await branchRepo.findOne({ where: { tenantId: tenant.id } });
  if (!branch) {
    branch = branchRepo.create({ name: 'Sede Principal', tenantId: tenant.id });
    await branchRepo.save(branch);
  }

  let warehouse = await warehouseRepo.findOne({ where: { tenantId: tenant.id } });
  if (!warehouse) {
    warehouse = warehouseRepo.create({
      tenantId: tenant.id,
      branchId: branch.id,
      name: 'Bodega Principal',
      type: 'GENERAL',
    });
    await warehouseRepo.save(warehouse);
    console.log('Warehouse created');

    // Create Items
    const item1 = itemRepo.create({ tenantId: tenant.id, name: 'Paracetamol 500mg', sku: 'PAR500', category: 'DRUG', minStockLevel: 50 });
    const item2 = itemRepo.create({ tenantId: tenant.id, name: 'Jeringa 5ml', sku: 'JER5', category: 'SUPPLY', minStockLevel: 100 });
    await itemRepo.save([item1, item2]);

    // Create Batches
    const today = new Date();
    const batch1 = batchRepo.create({
      itemId: item1.id,
      warehouseId: warehouse.id,
      batchNumber: 'B1-PAR',
      expirationDate: new Date(today.getFullYear(), today.getMonth() + 1, today.getDate()), // expires in 1 month
      currentQuantity: 100,
    });
    const batch2 = batchRepo.create({
      itemId: item1.id,
      warehouseId: warehouse.id,
      batchNumber: 'B2-PAR',
      expirationDate: new Date(today.getFullYear(), today.getMonth() + 2, today.getDate()), // expires in 2 months
      currentQuantity: 200,
    });
    const batch3 = batchRepo.create({
      itemId: item2.id,
      warehouseId: warehouse.id,
      batchNumber: 'B1-JER',
      expirationDate: new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()), // expires in 1 year
      currentQuantity: 500,
    });
    await batchRepo.save([batch1, batch2, batch3]);
    console.log('Mock items and batches created');
  }

  await AppDataSource.destroy();
}

seed().catch(console.error);
