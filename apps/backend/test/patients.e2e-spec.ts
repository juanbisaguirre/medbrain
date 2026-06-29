import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
const request = require('supertest');
import { AppModule } from './../src/app.module';

describe('PatientsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/patients (GET) - Should return 401 Unauthorized without token', () => {
    return request(app.getHttpServer())
      .get('/patients')
      .expect(401);
  });

  it('/patients (POST) - Should return 401 Unauthorized without token', () => {
    return request(app.getHttpServer())
      .post('/patients')
      .send({ firstName: 'Test', lastName: 'Patient' })
      .expect(401);
  });
});
