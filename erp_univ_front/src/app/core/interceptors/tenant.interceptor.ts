import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { TenantService } from '../services/tenant.service';


export const tenantInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const tenantService = inject(TenantService);

  if (!authService.estSuperAdmin()) {
    return next(req);
  }

  const tenantId = tenantService.etablissementActifId();

  if (!tenantId) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        'X-EtablissementId': tenantId,
      },
    }),
  );
};
