import { Test, TestingModule } from '@nestjs/testing';
import { CreatePatientHandler } from './create-patient.handler';
import { PatientEntity } from '../../../infrastructure/database/entities/patient.entity';
import { MedicalRecordEntity } from '../../../infrastructure/database/entities/ehr.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreatePatientCommand } from './create-patient.command';

describe('CreatePatientHandler', () => {
  let handler: CreatePatientHandler;
  
  const mockPatientRepository = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(entity => Promise.resolve({ id: 'uuid-1234', ...entity })),
    findOne: jest.fn().mockResolvedValue(null),
  };

  const mockMedicalRecordRepository = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(entity => Promise.resolve(entity)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreatePatientHandler,
        {
          provide: getRepositoryToken(PatientEntity),
          useValue: mockPatientRepository,
        },
        {
          provide: getRepositoryToken(MedicalRecordEntity),
          useValue: mockMedicalRecordRepository,
        },
      ],
    }).compile();

    handler = module.get<CreatePatientHandler>(CreatePatientHandler);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  it('should save and return a new patient ID', async () => {
    const command = new CreatePatientCommand(
      'tenant-id',
      'John',
      'Doe',
      '12345678',
      'john@example.com',
      '+1234567890',
      new Date('1990-01-01'),
      'MALE'
    );

    const result = await handler.execute(command);
    
    expect(mockPatientRepository.findOne).toHaveBeenCalled();
    expect(mockPatientRepository.create).toHaveBeenCalled();
    expect(mockPatientRepository.save).toHaveBeenCalled();
    expect(mockMedicalRecordRepository.create).toHaveBeenCalled();
    expect(mockMedicalRecordRepository.save).toHaveBeenCalled();
    expect(result).toBe('uuid-1234');
  });
});
