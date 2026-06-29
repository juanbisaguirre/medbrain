import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, Index, OneToMany, ManyToOne } from 'typeorm';
import { PatientEntity } from './patient.entity';
import { UserEntity } from './user.entity';

@Entity('medical_records')
export class MedicalRecordEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => PatientEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: PatientEntity;

  @Column({ name: 'patient_id' })
  @Index({ unique: true })
  patientId: string;

  @Column({ name: 'blood_type', nullable: true, length: 10 })
  bloodType: string;

  @Column({ type: 'text', nullable: true })
  allergies: string;

  @Column({ name: 'chronic_conditions', type: 'text', nullable: true })
  chronicConditions: string;

  @Column({ name: 'family_history', type: 'text', nullable: true })
  familyHistory: string;

  @Column({ type: 'text', nullable: true })
  surgeries: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => ConsultationEntity, (consultation) => consultation.medicalRecord)
  consultations: ConsultationEntity[];
}

@Entity('consultations')
export class ConsultationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => MedicalRecordEntity, (record) => record.consultations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'medical_record_id' })
  medicalRecord: MedicalRecordEntity;

  @Column({ name: 'medical_record_id' })
  @Index()
  medicalRecordId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'professional_id' })
  professional: UserEntity;

  @Column({ name: 'professional_id' })
  @Index()
  professionalId: string;

  @Column({ type: 'timestamp' })
  date: Date;

  @Column({ type: 'text' })
  reason: string;

  @Column({ type: 'text' })
  symptoms: string;

  @Column({ type: 'text' })
  diagnosis: string;

  @Column({ type: 'text' })
  treatment: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

@Entity('prescriptions')
export class PrescriptionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ConsultationEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'consultation_id' })
  consultation: ConsultationEntity;

  @Column({ name: 'consultation_id' })
  @Index()
  consultationId: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @ManyToOne(() => PatientEntity, { onDelete: 'CASCADE' })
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

  @Column({ type: 'timestamp' })
  date: Date;

  @OneToMany(() => PrescriptionItemEntity, (item) => item.prescription, { cascade: true })
  items: PrescriptionItemEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

@Entity('prescription_items')
export class PrescriptionItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PrescriptionEntity, (prescription) => prescription.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'prescription_id' })
  prescription: PrescriptionEntity;

  @Column({ name: 'prescription_id' })
  @Index()
  prescriptionId: string;

  @Column({ type: 'varchar', length: 255 })
  medicineName: string;

  @Column({ type: 'varchar', length: 255 })
  dosage: string;

  @Column({ type: 'varchar', length: 255 })
  frequency: string;

  @Column({ type: 'varchar', length: 255 })
  duration: string;
}
