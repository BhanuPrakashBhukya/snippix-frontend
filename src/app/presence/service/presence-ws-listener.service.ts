import { Injectable } from '@angular/core';
import { PresenceStateService } from './presence-state.service';
import { WsService } from '../../core/ws.service';

@Injectable({ providedIn: 'root' })
export class PresenceWsListener {

  constructor(
    ws: WsService,
    presence: PresenceStateService,
  ) {
    ws.presence$().subscribe(msg => {
      msg.status === 'ONLINE'
        ? presence.setOnline(msg.userId)
        : presence.setOffline(msg.userId);
    });
  }
}