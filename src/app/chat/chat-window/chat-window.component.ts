import { CommonModule } from '@angular/common';
import { AfterViewChecked, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ChatStateService } from '../service/chat-state.service';
import { WsService } from '../../core/ws.service';
import { FormsModule } from '@angular/forms';
import { User } from '../model/user';
import { PresenceStateService } from '../../presence/service/presence-state.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-window.component.html',
  styleUrl: './chat-window.component.css',
})
export class ChatWindowComponent implements OnInit, AfterViewChecked {
  activeChat: User | null = null;
  messages: any[] = [];
  draft = '';
  messagesSubject: any;
  private pendingScroll: 'auto' | 'smooth' | null = null;
  private shouldAutoScroll = true;
  online$?: Observable<boolean>;

  @ViewChild('messagesContainer', { static: false })
  private messagesContainer!: ElementRef<HTMLDivElement>;

  constructor(
    private chatState: ChatStateService,
    private ws: WsService,
    public presence: PresenceStateService,
  ) {}

  ngAfterViewChecked() {
    if (
      !this.pendingScroll ||
      !this.messagesContainer ||
      !this.shouldAutoScroll
    ) {
      this.pendingScroll = null;
      return;
    }
    const el = this.messagesContainer.nativeElement;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: this.pendingScroll === 'smooth' ? 'smooth' : 'auto',
    });
    this.pendingScroll = null;
  }

  ngOnInit() {
    this.chatState.activeChat$.subscribe((chat) => {
      this.activeChat = chat;
      if (!chat) {
        this.online$ = undefined;
        return; // <-- important guard
      }
      this.online$ = this.presence.isOnline$(chat.keycloakUserId);
      this.pendingScroll = 'auto';
    });

    this.chatState.messages$.subscribe((msgs) => {
      this.messages = msgs;
      this.pendingScroll = 'smooth';

      if (msgs.length && this.activeChat) {
        const lastMsg = msgs[msgs.length - 1];
        if (!lastMsg.mine) {
          const u1 = this.activeChat.keycloakUserId;
          const u2 = lastMsg.from;

          const conversationId = u1 < u2 ? `${u1}#${u2}` : `${u2}#${u1}`;
          this.ws.send({
            type: 'READ',
            payload: {
              conversationId,
              messageTime: lastMsg.timeUuid,
              sender: lastMsg.from,
            },
          });

          console.log('📖 READ SENT for message:', lastMsg.id);
        }
      }
    });

    this.ws.chatMessages$().subscribe((msg) => {
      this.chatState.handleIncomingMessage(msg);
    });

    this.ws.readReceipts$().subscribe((r) => this.chatState.markRead(r));
    this.ws
      .deliveredReceipts$()
      .subscribe((r) => this.chatState.markDelivered(r));

    this.ws.isConnected$().subscribe((connected) => {
      if (connected) {
        this.ws.send({
          type: 'PING',
          payload: null,
        });
      }
    });
  }

  ngAfterViewInit() {
    if (!this.messagesContainer) return;

    const el = this.messagesContainer.nativeElement;

    el.addEventListener('scroll', () => {
      const threshold = 80;
      const atBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight < threshold;

      this.shouldAutoScroll = atBottom;
    });
  }

  private scrollToBottom(smooth = true) {
    if (!this.messagesContainer) return;

    const el = this.messagesContainer.nativeElement;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }

  send() {
    if (!this.draft.trim() || !this.activeChat) return;
    const tempId = crypto.randomUUID();
    const msg = {
      type: 'CHAT',
      payload: {
        to: this.activeChat.keycloakUserId,
        content: this.draft,
        clientTempId: tempId,
      },
    };

    this.chatState.addLocalMessage({
      id: tempId,
      tempId: tempId,
      text: this.draft,
      mine: true,
      // time: new Date().toLocaleTimeString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sent: true,
      delivered: false,
      seen: false,
    });

    this.ws.send(msg);
    this.draft = '';
  }
}