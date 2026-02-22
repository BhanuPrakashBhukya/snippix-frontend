import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, filter, map, Subject } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthStateService } from './auth-state.service';

@Injectable({
  providedIn: 'root',
})
export class WsService {
  wsURL = environment.wsBaseUrl;

  private socket: WebSocket | null = null;

  private connected$ = new BehaviorSubject<boolean>(false);
  private messages$ = new Subject<any>();
  allowReconnect: boolean = false;

  constructor(
    private zone: NgZone,
    private auth: AuthStateService,
  ) {}

  connect() {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.allowReconnect = true;
      console.log('WS already connected');
      return;
    }

    const url = `${this.wsURL}/chat?token=${this.auth.token}`;
    this.socket = new WebSocket(url);

    this.socket.onopen = () => {
      this.zone.run(() => {
        console.log('WS connected');
        this.allowReconnect = true;
        this.connected$.next(true);
      });
    };

    this.socket.onmessage = (event) => {
      this.zone.run(() => {
        const data = JSON.parse(event.data);
        this.messages$.next(data);
      });
    };

    this.socket.onclose = () => {
      this.zone.run(() => {
        this.connected$.next(false);

        if (this.allowReconnect && this.auth.token) {
          setTimeout(() => this.connect(), 1500);
        }
      });
    };

    this.socket.onerror = (err) => {
      console.error('WS error', err);
    };
  }

  // =====================
  // SEND
  // =====================
  send(message: any) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.warn('WS not connected, cannot send');
      return;
    }
    this.socket.send(JSON.stringify(message));
  }

  // =====================
  // DISCONNECT
  // =====================
  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

  // =====================
  // STREAMS
  // =====================
  isConnected$() {
    return this.connected$.asObservable();
  }

  // messagesStream$() {
  //   return this.messages$.asObservable();
  // }

  chatMessages$() {
    return this.messages$.pipe(
      filter((msg) => msg.type === 'CHAT'),
      map((msg) => msg.payload),
    );
  }

  presence$() {
    return this.messages$.pipe(filter((msg) => msg.type === 'PRESENCE'));
  }

  reconnect() {
    this.disconnect();
    this.connect();
  }

  readReceipts$() {
    return this.messages$.pipe(filter((m) => m.type === 'READ'));
  }

  deliveredReceipts$() {
    return this.messages$.pipe(filter((m) => m.type === 'DELIVERED'));
  }
}
