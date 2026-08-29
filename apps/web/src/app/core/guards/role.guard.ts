import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// canMatch — prevents the route from registering at all, not just blocking navigation
export const roleGuard = (...roles: string[]): CanMatchFn => () => {
  const auth   = inject(AuthService);
  const router = inject(Router);
  const user   = auth.currentUser();
  return user && roles.includes(user.role) ? true : router.parseUrl('/auth/login');
};
