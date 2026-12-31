import { ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  const handler = () => undefined;
  class TestController {}
  let request: {
    headers: { authorization: string };
    user?: Record<string, unknown>;
  };
  let jwtService: { verify: jest.Mock };
  let prisma: { userRole: { findMany: jest.Mock } };
  let guard: JwtAuthGuard;

  beforeEach(() => {
    request = { headers: { authorization: 'Bearer access-token' } };
    jwtService = {
      verify: jest.fn().mockReturnValue({
        sub: 'user-id',
        email: 'user@example.com',
        permissions: ['forged.permission'],
      }),
    };
    prisma = {
      userRole: {
        findMany: jest.fn().mockResolvedValue([
          {
            role: {
              name: 'USER',
              permissions: [
                { permission: { name: 'trips.read' } },
              ],
            },
          },
          {
            role: {
              name: 'ADMIN',
              permissions: [
                { permission: { name: 'users.manage' } },
                { permission: { name: 'trips.read' } },
              ],
            },
          },
        ]),
      },
    };
    guard = new JwtAuthGuard(
      jwtService as unknown as JwtService,
      new Reflector(),
      prisma as unknown as PrismaService,
    );
  });

  it('loads current roles and permissions from the database', async () => {
    const context = {
      getHandler: () => handler,
      getClass: () => TestController,
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;

    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(prisma.userRole.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-id' },
      select: {
        role: {
          select: {
            name: true,
            permissions: {
              select: {
                permission: {
                  select: { name: true },
                },
              },
            },
          },
        },
      },
    });
    expect(request.user).toEqual({
      sub: 'user-id',
      email: 'user@example.com',
      id: 'user-id',
      roles: ['USER', 'ADMIN'],
      permissions: ['trips.read', 'users.manage'],
    });
  });
});
