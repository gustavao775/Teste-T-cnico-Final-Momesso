import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const authenticated = authService.isAuthenticated();

  console.debug('[authGuard] checked', { authenticated });

  if (authenticated) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
