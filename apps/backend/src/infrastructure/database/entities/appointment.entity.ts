import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { TenantEntity } from './tenant.entity';
import { PatientEntity } from './patient.entity';
import { UserEntity } from './user.entity';
import { BranchEntity, RoomEntity } from './organization.entity';
import { PatientInsuranceEntity } from './insurance.entity';

@Entity('appointments')
export class AppointmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TenantEntity)
  @JoinColumn({ name: 'tenant_id' })
  tenant: TenantEntity;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @ManyToOne(() => PatientEntity)
  @JoinColumn({ name: 'patient_id' })
  patient: PatientEntity;

  @Column({ name: 'patient_id' })
  @Index()
  patientId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'professional_id' })
  professional: UserEntity;

  @Column({ name: 'professional_id' })
  @Index()
  professionalId: string;

  @Column({ name: 'start_time', type: 'timestamp' })
  @Index()
  startTime: Date;

  @Column({ name: 'end_time', type: 'timestamp' })
  endTime: Date;

  @ManyToOne(() => BranchEntity)
  @JoinColumn({ name: 'branch_id' })
  branch: BranchEntity;

  @Column({ name: 'branch_id' })
  @Index()
  branchId: string;

  @ManyToOne(() => RoomEntity)
  @JoinColumn({ name: 'room_id' })
  room: RoomEntity;

  @Column({ name: 'room_id' })
  @Index()
  roomId: string;

  @ManyToOne(() => PatientInsuranceEntity, { nullable: true })
  @JoinColumn({ name: 'patient_insurance_id' })
  patientInsurance: PatientInsuranceEntity;

  @Column({ name: 'patient_insurance_id', nullable: true })
  patientInsuranceId: string | null;

  @Column({ type: 'text' })
  reason: string;

  @Column({ type: 'varchar', length: 30, default: 'SCHEDULED' })
  status: 'SCHEDULED' | 'CONFIRMED' | 'WAITING_ROOM' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED' | 'NO_SHOW';

  @Column({ name: 'reminder_sent_at', type: 'timestamp', nullable: true })
  reminderSentAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
