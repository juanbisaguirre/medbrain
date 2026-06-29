import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, ManyToMany, JoinTable } from 'typeorm';
import { UserEntity } from './user.entity';
import { BranchEntity, SpecialtyEntity } from './organization.entity';

@Entity('professional_profiles')
export class ProfessionalProfileEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ name: 'user_id', unique: true })
  userId: string;

  @Column({ nullable: true })
  specialty: string;

  @Column({ name: 'photo_url', nullable: true })
  photoUrl: string;

  @Column({ name: 'default_appointment_duration', default: 30 })
  defaultAppointmentDuration: number;

  @Column({ name: 'base_price', type: 'decimal', precision: 10, scale: 2, default: 0 })
  basePrice: number;

  @Column({ name: 'allows_virtual', default: true })
  allowsVirtual: boolean;

  @Column({ name: 'allows_in_person', default: true })
  allowsInPerson: boolean;

  @Column({ name: 'medical_license', type: 'varchar', length: 50, nullable: true })
  medicalLicense: string;

  @Column({ name: 'digital_signature_hash', type: 'text', nullable: true })
  digitalSignatureHash: string;

  @ManyToMany(() => SpecialtyEntity)
  @JoinTable({
    name: 'professional_specialties',
    joinColumn: { name: 'professional_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'specialty_id', referencedColumnName: 'id' }
  })
  specialties: SpecialtyEntity[];

  @ManyToMany(() => BranchEntity)
  @JoinTable({
    name: 'professional_branches',
    joinColumn: { name: 'professional_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'branch_id', referencedColumnName: 'id' }
  })
  branches: BranchEntity[];
}
