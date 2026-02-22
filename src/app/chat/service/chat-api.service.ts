import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Message } from '../model/message';
import { environment } from '../../../environments/environment';
import { AuthStateService } from '../../core/auth-state.service';

@Injectable({
  providedIn: 'root',
})
export class ChatApiService {
  baseURL = environment.apiBaseUrl + '/api/chat/';

  constructor(
    private http: HttpClient,
    private authState: AuthStateService,
  ) {}

  loadMessages(otherUserId: string): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.baseURL}${otherUserId}/messages?limit=50`, {
      headers: {
        Authorization: `Bearer ${this.authState.token}`,
      },
    });
  }
}