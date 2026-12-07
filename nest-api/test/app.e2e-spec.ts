import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { vi } from 'vitest';
import { ValidationPipe } from '@nestjs/common';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  const prismaMock = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));
    await app.init();
  });

  it('GET / returns the API status', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('POST /auth/register validates required fields', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'not-an-email', password: 'short' })
      .expect(400);
  });

  it('POST /auth/register registers a normalized donor', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockImplementation(({ data }) => Promise.resolve({
      id: 'user-1',
      email: data.email,
      name: data.name,
      role: data.role,
      createdAt: new Date('2026-12-07T00:00:00.000Z'),
    }));

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: '  Donor@Example.com ',
        password: 'strong-password',
        name: '  Community Pantry ',
        role: 'DONOR',
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          id: 'user-1',
          email: 'donor@example.com',
          name: 'Community Pantry',
          role: 'DONOR',
        });
      });
  });

  it('POST /auth/register rejects duplicate emails', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 'existing-user' });

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'donor@example.com',
        password: 'strong-password',
        name: 'Community Pantry',
        role: 'DONOR',
      })
      .expect(409);
  });

  afterAll(async () => {
    await app.close();
  });
});
