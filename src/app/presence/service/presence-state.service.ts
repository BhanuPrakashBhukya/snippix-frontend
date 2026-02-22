import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PresenceStateService {

  private onlineMapSubject =
    new BehaviorSubject<Map<string, boolean>>(new Map());

  /** expose full map if needed elsewhere */
  onlineMap$ = this.onlineMapSubject.asObservable();

  /** ✅ derived observable for ONE user */
  isOnline$(userId: string) {
    return this.onlineMap$.pipe(
      map(map => map.get(userId) ?? false)
    );
  }

  setOnline(userId: string) {
    const map = new Map(this.onlineMapSubject.value);
    map.set(userId, true);
    this.onlineMapSubject.next(map);
  }

  setOffline(userId: string) {
    const map = new Map(this.onlineMapSubject.value);
    map.set(userId, false);
    this.onlineMapSubject.next(map);
  }
}
