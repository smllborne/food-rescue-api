import { ConflictException } from '@nestjs/common';
import { compare } from 'bcryptjs';
import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  const dto = {
    email: '  DONOR@Example.com ',
    password: 'strong-password',
    name: '  Food Pantry  ',
    phone: '555-0100',
    role: 'DONOR' as const,
  };

  function createService(overrides: Record<string, unknown> = {}) {
    const prisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockImplementation(({ data, select }) => ({
          id: 'user-1',
          email: data.email,
          name: data.name,
          role: data.role,
          createdAt: new Date('2026-12-07T00:00:00.000Z'),
          select,
        })),
      },
      ...overrides,
    };

    return {
      prisma,
      service: new AuthService(prisma as unknown as PrismaService),
    };
  }

  it('normalizes registration input and stores a bcrypt password hash', async () => {
    const { prisma, service } = createService();

    const user = await service.register(dto);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'donor@example.com' },
    });
    expect(prisma.user.create).toHaveBeenCalledOnce();
    const createArgs = prisma.user.create.mock.calls[0][0];
    expect(createArgs.data.email).toBe('donor@example.com');
    expect(createArgs.data.name).toBe('Food Pantry');
    expect(createArgs.data.passwordHash).not.toBe(dto.password);
    await expect(compare(dto.password, createArgs.data.passwordHash)).resolves.toBe(true);
    expect(user).toMatchObject({
      id: 'user-1',
      email: 'donor@example.com',
      name: 'Food Pantry',
      role: 'DONOR',
    });
  });

  it('rejects an already registered email', async () => {
    const { prisma, service } = createService();
    prisma.user.findUnique.mockResolvedValue({ id: 'existing-user' });

    await expect(service.register(dto)).rejects.toBeInstanceOf(ConflictException);
    await expect(service.register(dto)).rejects.toThrow('Email already registered');
    expect(prisma.user.create).not.toHaveBeenCalled();
  });
});
