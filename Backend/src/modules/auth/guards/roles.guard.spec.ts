import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from '../decorators/roles.decorator';
import { RolesGuard } from './roles.guard';

class RoleProtectedController {
  @Roles('ADMIN', 'MODERATOR')
  moderate() {}
}

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  const contextFor = (roles?: string[]) =>
    ({
      getHandler: () => RoleProtectedController.prototype.moderate,
      getClass: () => RoleProtectedController,
      switchToHttp: () => ({ getRequest: () => ({ user: { roles } }) }),
    }) as unknown as ExecutionContext;

  it('allows a request with one of the required roles', () => {
    expect(guard.canActivate(contextFor(['USER', 'ADMIN']))).toBe(true);
  });

  it('rejects a request without a required role', () => {
    expect(() => guard.canActivate(contextFor(['USER']))).toThrow(
      ForbiddenException,
    );
  });
});
