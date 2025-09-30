import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService, User } from './auth.service';

export function roleGuard(allowed: Array<User['role']>): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const current = auth.user$.value;
    if (current && allowed.includes(current.role)) return true;
    router.navigate(['/']);
    return false;
  };
}



