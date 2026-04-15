import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Factory that returns a CanActivateFn requiring one of the supplied roles.
 * - Not logged in          → /login
 * - Logged in, wrong role  → /forbidden
 *
 * Usage in routes:
 *   canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')]
 */
export const roleGuard = (...allowedRoles: string[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router      = inject(Router);

    if (!authService.isLoggedIn()) {
      router.navigate(['/login']);
      return false;
    }

    if (authService.hasRole(...allowedRoles)) {
      return true;
    }

    router.navigate(['/forbidden']);
    return false;
  };
};
