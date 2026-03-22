  import { Inject, inject, Injectable, PLATFORM_ID } from "@angular/core";
  import { ActivatedRouteSnapshot, CanActivate, CanActivateFn, GuardResult, MaybeAsync, Route, RouterStateSnapshot } from "@angular/router";
  import { Router } from "@angular/router";
  import { UserService} from "./user.service";
  import { isPlatformBrowser } from "@angular/common";

  export const AuthService: CanActivateFn = (route) => {
      const platFormId = inject(PLATFORM_ID);
      const auth = inject(UserService)
      const router = inject(Router)
      const requiredRoles = route.data?.['roles'] as string[] | undefined;
      if(!isPlatformBrowser(platFormId)){
          return true;
      }


    if (!auth.isLoggedIn()) {
      router.navigate(['/login']);
      return false;
    }

    const userRole = auth.getRoles();

    if (!userRole) {
      router.navigate(['/login']);
      return false;
    }

    if (requiredRoles && !requiredRoles.includes(userRole)) {
      router.navigate(['/login']);
      return false;
    }

    return true;
  };