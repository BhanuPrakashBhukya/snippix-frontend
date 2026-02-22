import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  fullurl: string = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  login(payload: { username: string; password: string }) {
    return this.http.post<any>(`${this.fullurl}/auth/login`, payload, {withCredentials: true});
  }

  refresh() {
    return this.http.post<any>(`${this.fullurl}/auth/refresh`,
      {},
      { withCredentials: true }
    );
  }

  logout() {
    return this.http.post(`${this.fullurl}/auth/logout`, {}, { withCredentials: true });
  }
}
