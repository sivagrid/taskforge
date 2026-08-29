import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { TokenService } from '../token.service';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const authService  = inject(AuthService);

  const addToken = (r: HttpRequest<unknown>) => {
    const token = tokenService.getAccessToken();
    return token ? r.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : r;
  };

  return next(addToken(req)).pipe(
    catchError(err => {
      if (err.status === 401) {
        // Silent refresh: get new access token, replay original request
        return authService.refreshToken().pipe(
          switchMap(() => next(addToken(req))),
          catchError(refreshErr => {
            authService.logout(); // refresh failed — force re-login
            return throwError(() => refreshErr);
          }),
        );
      }
      return throwError(() => err);
    }),
  );
};
