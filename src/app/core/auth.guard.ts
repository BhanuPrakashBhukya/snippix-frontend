import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStateService } from './auth-state.service';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthStateService);
  const router = inject(Router);

  if (!auth.isReady) {
    return true;
  }

  if (auth.isAuthenticated) return true;

  router.navigate(['/login']);
  return false;
};