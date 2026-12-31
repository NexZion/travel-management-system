import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditService } from 'src/common/services/audit.service';
import { PrismaService } from 'src/database/prisma/prisma.service';
import { AssignRoleDto } from './dto/assign-role.dto';
import { GetUsersDto } from './dto/get-users.dto';
import { UserStatus } from './dto/update-user-status.dto';
import { UsersService } from './users.service';

describe('UsersService admin operations', () => {
  let service: UsersService;
  let prisma: any;
  let transaction: any;
  let auditService: { log: jest.Mock };

  beforeEach(() => {
    transaction = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'target-user',
          status: UserStatus.ACTIVE,
        }),
        update: jest.fn().mockResolvedValue({
          id: 'target-user',
          full_name: 'Traveler',
          email: 'traveler@example.com',
          status: UserStatus.SUSPENDED,
        }),
      },
      userStatusHistory: { create: jest.fn().mockResolvedValue({}) },
    };
    prisma = {
      $transaction: jest.fn((callback) => callback(transaction)),
      user: {
        findUnique: jest.fn().mockResolvedValue({ id: 'target-user' }),
        findMany: jest.fn().mockResolvedValue([{ id: 'target-user' }]),
        count: jest.fn().mockResolvedValue(1),
      },
      role: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'role-id',
          name: 'TRAVELER',
        }),
      },
      userRole: {
        create: jest.fn().mockResolvedValue({
          userId: 'target-user',
          roleId: 'role-id',
          role: { name: 'TRAVELER' },
        }),
        findUnique: jest.fn().mockResolvedValue({ id: 'assignment-id' }),
        delete: jest.fn().mockResolvedValue({}),
      },
    };
    auditService = { log: jest.fn().mockResolvedValue({}) };
    service = new UsersService(
      prisma as PrismaService,
      auditService as unknown as AuditService,
    );
  });

  it('lists filtered users with a matching total and safe selected fields', async () => {
    const filters: GetUsersDto = {
      search: 'traveler',
      role: 'TRAVELER',
      status: UserStatus.ACTIVE,
      page: 2,
      limit: 5,
    };

    await expect(service.findAll(filters)).resolves.toEqual({
      data: [{ id: 'target-user' }],
      page: 2,
      limit: 5,
      total: 1,
    });

    const listArgs = prisma.user.findMany.mock.calls[0][0];
    expect(listArgs.where).toEqual({
      status: UserStatus.ACTIVE,
      OR: [
        { full_name: { contains: 'traveler', mode: 'insensitive' } },
        { email: { contains: 'traveler', mode: 'insensitive' } },
        { phone: { contains: 'traveler', mode: 'insensitive' } },
      ],
      roles: { some: { role: { name: 'TRAVELER' } } },
    });
    expect(listArgs.skip).toBe(5);
    expect(listArgs.take).toBe(5);
    expect(listArgs.select.password).toBeUndefined();
    expect(prisma.user.count).toHaveBeenCalledWith({
      where: listArgs.where,
    });
  });

  it('retrieves a user without returning password data', async () => {
    await service.findById('target-user');
    const args = prisma.user.findUnique.mock.calls[0][0];

    expect(args.where).toEqual({ id: 'target-user' });
    expect(args.select.password).toBeUndefined();
  });

  it('returns not found for a missing user detail', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.findById('missing-user')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates status, records status history, and audits the actor', async () => {
    await service.updateStatus(
      'target-user',
      UserStatus.SUSPENDED,
      'admin-user',
    );

    expect(transaction.userStatusHistory.create).toHaveBeenCalledWith({
      data: {
        userId: 'target-user',
        previousStatus: UserStatus.ACTIVE,
        newStatus: UserStatus.SUSPENDED,
        changedById: 'admin-user',
      },
    });
    expect(auditService.log).toHaveBeenCalledWith({
      action: 'ADMIN_USER_STATUS_UPDATE',
      userId: 'admin-user',
      metadata: {
        targetUserId: 'target-user',
        previousStatus: UserStatus.ACTIVE,
        newStatus: UserStatus.SUSPENDED,
      },
    });
  });

  it('prevents an administrator from suspending or deleting their own account', async () => {
    await expect(
      service.updateStatus(
        'admin-user',
        UserStatus.SUSPENDED,
        'admin-user',
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(transaction.user.update).not.toHaveBeenCalled();
    expect(auditService.log).not.toHaveBeenCalled();
  });

  it('assigns an existing role and writes an audit record', async () => {
    const dto: AssignRoleDto = { roleId: 'role-id' };

    await service.assignRole('target-user', dto, 'admin-user');

    expect(prisma.userRole.create).toHaveBeenCalledWith({
      data: { userId: 'target-user', roleId: 'role-id' },
      select: {
        userId: true,
        roleId: true,
        role: { select: { name: true } },
      },
    });
    expect(auditService.log).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'ADMIN_USER_ROLE_ASSIGN',
        userId: 'admin-user',
      }),
    );
  });

  it('rejects duplicate role assignments', async () => {
    prisma.userRole.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Duplicate role', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(
      service.assignRole('target-user', { roleId: 'role-id' }, 'admin-user'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('prevents administrators from removing their own ADMIN role', async () => {
    prisma.role.findUnique.mockResolvedValue({
      id: 'admin-role',
      name: 'ADMIN',
    });

    await expect(
      service.removeRole('admin-user', 'admin-role', 'admin-user'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.userRole.delete).not.toHaveBeenCalled();
  });

  it('removes an assigned role and audits the change', async () => {
    await expect(
      service.removeRole('target-user', 'role-id', 'admin-user'),
    ).resolves.toEqual({
      userId: 'target-user',
      roleId: 'role-id',
      roleName: 'TRAVELER',
    });
    expect(prisma.userRole.delete).toHaveBeenCalledWith({
      where: {
        userId_roleId: { userId: 'target-user', roleId: 'role-id' },
      },
    });
    expect(auditService.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'ADMIN_USER_ROLE_REMOVE' }),
    );
  });
});
