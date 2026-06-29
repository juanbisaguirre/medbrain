export class MedicalRecord {
  constructor(
    public id: string,
    public patientId: string,
    public bloodType: string | null,
    public allergies: string | null,
    public chronicConditions: string | null,
    public familyHistory: string | null,
    public surgeries: string | null,
    public createdAt: Date,
    public updatedAt: Date,
  ) {}
}

export class Consultation {
  constructor(
    public id: string,
    public medicalRecordId: string,
    public professionalId: string,
    public date: Date,
    public reason: string,
    public symptoms: string,
    public diagnosis: string,
    public treatment: string,
    public notes: string | null,
    public createdAt: Date,
    public updatedAt: Date,
  ) {}
}
