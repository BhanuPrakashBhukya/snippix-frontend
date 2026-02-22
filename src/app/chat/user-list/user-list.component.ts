import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ChatStateService } from '../service/chat-state.service';
import { User } from '../model/user';
import { UserService } from '../service/user.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css',
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  selectedId: string | null = null;

  constructor(
    private chatState: ChatStateService,
    private userService: UserService,
  ) {}

  ngOnInit(): void {
    this.getUsers();
  }

  select(user: User) {
    this.selectedId = user.keycloakUserId;
    user.unread = 0;
    this.chatState.setActiveChat(user);
  }

  log(u: User) {
    console.log('Clicked from template', u);
  }

  getUsers() {
    this.userService.getUsers().subscribe({
      next: (resp: User[]) => {
        this.users = resp;
      },
      error: (err) => {
        console.error('Failed to fetch users', err);
      },
    });
  }
}
