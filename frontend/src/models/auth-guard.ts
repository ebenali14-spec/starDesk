import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { LoginService } from '../services/loginService/login-service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(LoginService);
  const router = inject(Router);

  // ❌ Pas connecté
  if (!auth.isConnected()) {
    router.navigate(['/home']);
    return false;
  }

  const url = state.url;

  // 🧑 Client
  if (url.startsWith('/client') && !auth.isClient()) {
    router.navigate(['rror']);
    return false;
  }

  // 🧑‍💼 Agent
  if (url.startsWith('/agent') && !auth.isAgent()) {
    router.navigate(['error']);
    return false;
  }

  // 👑 Admin
  if (url.startsWith('/admin') && !auth.isAdmin()) {
    router.navigate(['error']);
    return false;
  }

  return true;
};