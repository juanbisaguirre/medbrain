import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { TenantEntity } from './tenant.entity';
import { PatientEntity } from './patient.entity';

@Entity('health_insurances')
export class HealthInsuranceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TenantEntity)
  @JoinColumn({ name: 'tenant_id' })
  tenant: TenantEntity;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  code: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

@Entity('health_insurance_plans')
export class HealthInsurancePlanEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => HealthInsuranceEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'insurance_id' })
  insurance: HealthInsuranceEntity;

  @Column({ name: 'insurance_id' })
  @Index()
  insuranceId: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ name: 'requires_token', default: false })
  requiresToken: boolean;
}

@Entity('patient_insurances')
export class PatientInsuranceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PatientEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: PatientEntity;

  @Column({ name: 'patient_id' })
  @Index()
  patientId: string;

  @ManyToOne(() => HealthInsurancePlanEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'plan_id' })
  plan: HealthInsurancePlanEntity;

  @Column({ name: 'plan_id' })
  @Index()
  planId: string;

  @Column({ name: 'affiliate_number', type: 'varchar', length: 100 })
  affiliateNumber: string;

  @Column({ name: 'is_primary', default: false })
  isPrimary: boolean;

  @Column({ name: 'expiration_date', type: 'date', nullable: true })
  expirationDate: Date;
}
