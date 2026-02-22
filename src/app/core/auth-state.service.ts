import { Injectable } from '@angular/core';
import { Observable, ReplaySubject } from 'rxjs';
import { User } from '../chat/model/user';

@Injectable({
  providedIn: 'root',
})
export class AuthStateService {
  private accessToken: string | null = null;
  private user: User | null = null;

  private refreshing = false;
  private refreshSubject = new ReplaySubject<string>(1);
  private initialized = false;

  // ===== getters =====

  get token(): string | null {
    return this.accessToken;
  }

  get isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  get currentUser(): User | null {
    return this.user;
  }

  get isRefreshing(): boolean {
    return this.refreshing;
  }

  // used by guard to avoid redirect before refresh finishes
  get isReady(): boolean {
    return this.initialized;
  }

  // ===== state mutation =====

  setToken(token: string) {
    this.accessToken = token;
  }

  setUser(user: User) {
    this.user = user;
  }

  setAuth(token: string, user: User) {
    this.accessToken = token;
    this.user = user;
    this.initialized = true;
  }

  clearAuth() {
    this.accessToken = null;
    this.user = null;
    this.initialized = true;
  }

  // ===== refresh coordination =====

  startRefresh() {
    this.refreshing = true;
  }

  endRefresh(token: string) {
    this.refreshing = false;
    this.accessToken = token;

    this.refreshSubject.next(token);
    this.refreshSubject.complete();

    // new subject for next refresh cycle
    this.refreshSubject = new ReplaySubject<string>(1);

    this.initialized = true;
  }

  refreshFailed() {
    this.refreshing = false;
    this.refreshSubject.error('Refresh failed');
    this.initialized = true;
  }

  waitForRefresh(): Observable<string> {
    return this.refreshSubject.asObservable();
  }
}
