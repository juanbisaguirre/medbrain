import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { TenantEntity } from './tenant.entity';
import { BranchEntity } from './organization.entity';
import { UserEntity } from './user.entity';

@Entity('warehouses')
export class WarehouseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TenantEntity)
  @JoinColumn({ name: 'tenant_id' })
  tenant: TenantEntity;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @ManyToOne(() => BranchEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'branch_id' })
  branch: BranchEntity;

  @Column({ name: 'branch_id' })
  @Index()
  branchId: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 50, default: 'GENERAL' })
  type: string; // PHARMACY, SURGERY, GENERAL
}

@Entity('inventory_items')
export class ItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TenantEntity)
  @JoinColumn({ name: 'tenant_id' })
  tenant: TenantEntity;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  sku: string;

  @Column({ type: 'varchar', length: 50 })
  category: string; // DRUG, SUPPLY, EQUIPMENT

  @Column({ name: 'min_stock_level', type: 'int', default: 0 })
  minStockLevel: number;

  @Column({ name: 'base_price', type: 'decimal', precision: 10, scale: 2, default: 0 })
  basePrice: number;
}

@Entity('inventory_batches')
export class BatchEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ItemEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'item_id' })
  item: ItemEntity;

  @Column({ name: 'item_id' })
  @Index()
  itemId: string;

  @ManyToOne(() => WarehouseEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: WarehouseEntity;

  @Column({ name: 'warehouse_id' })
  @Index()
  warehouseId: string;

  @Column({ name: 'batch_number', type: 'varchar', length: 100 })
  batchNumber: string;

  @Column({ name: 'expiration_date', type: 'date', nullable: true })
  @Index()
  expirationDate: Date;

  @Column({ name: 'current_quantity', type: 'int', default: 0 })
  currentQuantity: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

@Entity('stock_movements')
export class StockMovementEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => BatchEntity)
  @JoinColumn({ name: 'batch_id' })
  batch: BatchEntity;

  @Column({ name: 'batch_id' })
  @Index()
  batchId: string;

  @Column({ name: 'movement_type', type: 'varchar', length: 20 })
  movementType: 'IN' | 'OUT' | 'ADJUSTMENT' | 'TRANSFER';

  @Column({ type: 'int' })
  quantity: number;

  @Column({ name: 'reference_document', type: 'varchar', length: 100, nullable: true })
  referenceDocument: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'performed_by' })
  performedBy: UserEntity;

  @Column({ name: 'performed_by' })
  performedById: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
