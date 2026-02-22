import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoginComponent } from "./core/auth/login/login.component";
import { NavbarComponent } from './navbar/navbar.component';
import { AuthStateService } from './core/auth-state.service';
import { CommonModule } from '@angular/common';
import { UserListComponent } from "./chat/user-list/user-list.component";
import { ChatWindowComponent } from "./chat/chat-window/chat-window.component";
import { ChatInfoComponent } from "./chat/chat-info/chat-info.component";
import { PresenceWsListener } from './presence/service/presence-ws-listener.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, CommonModule, UserListComponent, ChatWindowComponent], //ChatInfoComponent
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'snappix-app';

  constructor(public auth: AuthStateService, private _presenceListener: PresenceWsListener) {}
}