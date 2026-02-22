import { Component } from '@angular/core';
import { AuthStateService } from '../core/auth-state.service';
import { AuthService } from '../core/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { WsService } from '../core/ws.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {

  showMenu = false;

  constructor(
    public auth: AuthStateService,
    private authService: AuthService,
    private router: Router,
    private wsService: WsService
  ) {}

  toggleMenu() {
    this.showMenu = !this.showMenu;
  }

  logout() {
    this.wsService.send({
      type: 'LOGOUT',
      payload: null,
    });
    this.showMenu = false;
    this.authService.logout().subscribe(() => {
      this.auth.clearAuth();
      this.wsService.disconnect();
      this.router.navigate(['/login']);
    });
  }
}
