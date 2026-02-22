import { AuthService } from './auth.service';
import { AuthStateService } from './auth-state.service';
import { firstValueFrom } from 'rxjs';
import { UserService } from '../chat/service/user.service';
import { WsService } from './ws.service';
import { PresenceWsListener } from '../presence/service/presence-ws-listener.service';

export function appInitializer(
  authService: AuthService,
  authState: AuthStateService,
  userService: UserService,
  wsService: WsService,
  presenceListener: PresenceWsListener,
) {
  return async () => {
    try {
      const resp = await firstValueFrom(authService.refresh());
      const token = resp.access_token;
      authState.setToken(token);

      const user = await firstValueFrom(userService.getMe());
      authState.setUser(user);

      wsService.connect();
    } catch (e) {
      authState.clearAuth();
    }
  };
}
