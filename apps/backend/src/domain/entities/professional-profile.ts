export class ProfessionalProfile {
  constructor(
    public id: string,
    public userId: string,
    public specialty: string,
    public photoUrl: string | null,
    public defaultAppointmentDuration: number, // in minutes
    public allowsVirtual: boolean,
    public allowsInPerson: boolean,
  ) {}
}
