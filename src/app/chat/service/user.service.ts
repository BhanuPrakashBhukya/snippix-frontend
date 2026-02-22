import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { User } from '../model/user';
import { AuthStateService } from '../../core/auth-state.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  baseUrl = environment.apiBaseUrl + '/api/users';

  constructor(
    private http: HttpClient,
    private authState: AuthStateService,
  ) {}

  getMe(): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/me`, {
      headers: {
        Authorization: `Bearer ${this.authState.token}`,
      },
    });
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.baseUrl, {
      headers: {
        Authorization: `Bearer ${this.authState.token}`,
      },
    });
  }
}