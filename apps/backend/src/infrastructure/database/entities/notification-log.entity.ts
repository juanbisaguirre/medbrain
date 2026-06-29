import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { TenantEntity } from './tenant.entity';
import { PatientEntity } from './patient.entity';
import { AppointmentEntity } from './appointment.entity';

@Entity('notification_logs')
export class NotificationLogEntity {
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

  @ManyToOne(() => AppointmentEntity, { nullable: true })
  @JoinColumn({ name: 'appointment_id' })
  appointment: AppointmentEntity;

  @Column({ name: 'appointment_id', nullable: true })
  @Index()
  appointmentId: string;

  @Column({ type: 'varchar', length: 50 })
  type: 'WHATSAPP' | 'EMAIL' | 'SMS';

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'varchar', length: 50, default: 'SENT' })
  status: 'SENT' | 'FAILED' | 'PENDING';

  @CreateDateColumn({ name: 'sent_at' })
  sentAt: Date;
}
