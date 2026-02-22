import { Component } from '@angular/core';
import { AuthService } from '../../auth.service';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthStateService } from '../../auth-state.service';
import { UserService } from '../../../chat/service/user.service';
import { WsService } from '../../ws.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  loading = false;
  error: string | null = null;
  showPassword = false;
  loginSuccess = false;

  form: FormGroup;

  constructor(
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router,
    private authState: AuthStateService,
    private userService: UserService,
    private wsService: WsService
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  login() {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;

    this.authService.login(this.form.value).subscribe({
      next: (resp) => {
        const token = resp.access_token;
        this.authState.setToken(token);
        this.userService.getMe().subscribe((user) => {
          this.authState.setUser(user);
          this.wsService.connect();
          this.loading = false;
          this.loginSuccess = true;
          setTimeout(() => this.router.navigate(['/home']), 800);
        });
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Invalid credentials. Please try again.';
      },
    });
  }
}