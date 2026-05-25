import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const redirectIfAuthenticatedGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const authenticated = authService.isAuthenticated();

  console.debug('[redirectIfAuthenticatedGuard] checked', { authenticated });

  if (authenticated) {
    return router.createUrlTree(['/companies']);
  }

  return true;
};
