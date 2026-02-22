import {
  APP_INITIALIZER,
  ApplicationConfig,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { appInitializer } from './core/app-initializer';
import { AuthService } from './core/auth.service';
import { AuthStateService } from './core/auth-state.service';
import { UserService } from './chat/service/user.service';
import { WsService } from './core/ws.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: APP_INITIALIZER,
      useFactory: appInitializer,
      deps: [AuthService, AuthStateService, UserService, WsService],
      multi: true,
    },
  ],
};