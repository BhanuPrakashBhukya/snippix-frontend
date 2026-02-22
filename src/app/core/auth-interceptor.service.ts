import {
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthStateService } from './auth-state.service';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { WsService } from './ws.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private authState: AuthStateService,
    private authService: AuthService,
    private router: Router,
    private wsService: WsService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const authReq = this.addToken(req);

    return next.handle(authReq).pipe(
      catchError((err) => {
        if (err.status !== 401) {
          return throwError(() => err);
        }

        // if even retried request failed → refresh token is dead
        if (req.headers.has('X-Retry')) {
          this.forceLogout();
          return throwError(() => err);
        }

        if (this.authState.isRefreshing) {
          return this.authState.waitForRefresh().pipe(
            switchMap((token) => {
              const retryReq = this.addToken(req, token, true);
              return next.handle(retryReq);
            }),
          );
        }

        // start refresh
        this.authState.startRefresh();

        return this.authService.refresh().pipe(
          switchMap((resp) => {
            const token = resp.access_token;

            this.authState.endRefresh(token); // only token
            this.wsService.reconnect();
            const retryReq = this.addToken(req, token, true);
            return next.handle(retryReq);
          }),
          catchError((refreshErr) => {
            this.authState.refreshFailed();
            this.forceLogout();
            return throwError(() => refreshErr);
          }),
        );
      }),
    );
  }

  private addToken(req: HttpRequest<any>, token?: string, isRetry = false) {
    const accessToken = token ?? this.authState.token;

    let headers = req.headers;

    if (accessToken) {
      headers = headers.set('Authorization', `Bearer ${accessToken}`);
    }

    if (isRetry) {
      headers = headers.set('X-Retry', 'true');
    }

    return req.clone({ headers });
  }

  private forceLogout() {
    this.wsService.disconnect();
    this.authState.clearAuth();
    this.router.navigate(['/login']);
  }
}