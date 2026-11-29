import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TenantService } from '../services/tenant.service';

export const tenantInterceptor: HttpInterceptorFn = (req, next) => {
  const tenantService = inject(TenantService);
  const tenantId = tenantService.etablissementActifId();

  if (tenantId) {
    const reqWithTenant = req.clone({
      setHeaders: {
        'X-EtablissementId': tenantId
      }
    });
    return next(reqWithTenant);
  }

  return next(req);
};
