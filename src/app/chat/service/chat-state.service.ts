import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ChatApiService } from './chat-api.service';
import { Message } from '../model/message';
import { User } from '../model/user';

@Injectable({
  providedIn: 'root',
})
export class ChatStateService {
  private activeChatSubject = new BehaviorSubject<any>(null);
  activeChat$ = this.activeChatSubject.asObservable();

  private messagesSubject = new BehaviorSubject<any[]>([]);
  messages$ = this.messagesSubject.asObservable();

  constructor(private api: ChatApiService) {}

  setActiveChat(user: User) {
    this.activeChatSubject.next(user);
    this.api.loadMessages(user.keycloakUserId).subscribe({
      next: (list) => {
        const ui = list.map((m: Message) => ({
          id: m.messageId,
          timeUuid: m.messageTime,
          from: m.to,
          text: m.content,
          mine: m.to === user.keycloakUserId,
          // time: new Date(m.timestamp).toLocaleTimeString(),
          time: this.cassandraTimeToDate(m.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          seen: m.status === 'READ',
          delivered: m.status === 'DELIVERED' || m.status === 'READ',
        }));

        this.messagesSubject.next(ui);
      },
      error: () => this.messagesSubject.next([]),
    });
  }

  addLocalMessage(msg: any) {
    const list = this.messagesSubject.value;
    this.messagesSubject.next([...list, msg]);
  }

  cassandraTimeToDate(timeuuid: number): Date {
    const CASSANDRA_EPOCH_OFFSET = 122192928000000000n;
    const time = BigInt(timeuuid);
    const ms = (time - CASSANDRA_EPOCH_OFFSET) / 10000n;
    return new Date(Number(ms));
  }

  handleIncomingMessage(msg: any) {
    const active = this.activeChatSubject.value;
    if (!active) return;

    const current = this.messagesSubject.value;

    const serverMessage = {
      id: msg.messageId,
      tempId: msg.clientTempId,
      timeUuid: msg.messageTime,
      from: msg.to,
      text: msg.content,
      mine: msg.from !== active.keycloakUserId,
      time: this.cassandraTimeToDate(msg.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      sent: true,
      delivered: false,
      seen: false,
    };
    const index = current.findIndex((m) => m.tempId === msg.clientTempId);

    if (index !== -1 && msg.from !== active.keycloakUserId) {
      const updated = [...current];
      updated[index] = serverMessage;
      console.log('🧩 Messages AFTER replacement:', updated);
      this.messagesSubject.next(updated);
      return;
    }
    if (active.keycloakUserId === msg.from) {
      this.messagesSubject.next([...current, serverMessage]);
    }
  }

  markDelivered(receipt: any) {
    const { messageId, clientTempId } = receipt;

    const updated = this.messagesSubject.value.map((m) => {
      if (m.tempId && m.tempId === clientTempId) {
        return {
          ...m,
          id: messageId,
          delivered: true,
        };
      }
      if (m.id === messageId) {
        return { ...m, delivered: true };
      }

      return m;
    });

    this.messagesSubject.next(updated);
  }

  markRead(receipt: any) {
    const { messageTime } = receipt;

    const updated = this.messagesSubject.value.map((m) =>
      m.timeUuid === messageTime ? { ...m, seen: true, delivered: true } : m,
    );
    this.messagesSubject.next(updated);
  }
}
