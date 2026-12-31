import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionsGuard } from './permissions.guard';
import { Permissions } from '../decorators/permissions.decorator';

class PermissionProtectedController {
  @Permissions('trips.read', 'trips.update')
  updateTrip() {}
}

describe('PermissionsGuard', () => {
  const guard = new PermissionsGuard(new Reflector());

  const contextFor = (user?: { permissions?: string[] }) =>
    ({
      getHandler: () => PermissionProtectedController.prototype.updateTrip,
      getClass: () => PermissionProtectedController,
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    }) as unknown as ExecutionContext;

  it('allows requests with every required permission', () => {
    expect(
      guard.canActivate(
        contextFor({ permissions: ['trips.read', 'trips.update'] }),
      ),
    ).toBe(true);
  });

  it('rejects requests missing a required permission', () => {
    expect(() =>
      guard.canActivate(contextFor({ permissions: ['trips.read'] })),
    ).toThrow(ForbiddenException);
  });
});
