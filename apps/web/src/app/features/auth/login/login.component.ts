import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="logo-icon">TF</div>
          <div class="logo-text">TaskForge</div>
        </div>
        <h1 class="auth-title">Sign in to your account</h1>

        @if (error()) {
          <div class="alert-error">{{ error() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
          <div class="field">
            <label>Email address</label>
            <input formControlName="email" type="email" placeholder="you@company.com" />
            @if (form.controls.email.invalid && form.controls.email.touched) {
              <span class="field-error">Valid email is required</span>
            }
          </div>

          <div class="field">
            <label>Password</label>
            <input formControlName="password" type="password" placeholder="••••••••" />
            @if (form.controls.password.invalid && form.controls.password.touched) {
              <span class="field-error">Password is required</span>
            }
          </div>

          <button type="submit" class="btn-primary" [disabled]="form.invalid || loading()">
            {{ loading() ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <p class="auth-footer">
          Don't have an account? <a routerLink="/auth/register">Create one</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: #0f1117; padding: 24px;
    }
    .auth-card {
      background: #161b27; border: 1px solid #2a3347; border-radius: 12px;
      padding: 40px; width: 100%; max-width: 400px;
    }
    .auth-logo { display: flex; align-items: center; gap: 10px; margin-bottom: 24px; justify-content: center; }
    .logo-icon {
      width: 40px; height: 40px; background: #6366f1; border-radius: 10px;
      display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 700; color: #fff;
    }
    .logo-text { font-size: 20px; font-weight: 700; color: #e2e8f0; }
    .auth-title { font-size: 20px; font-weight: 600; color: #e2e8f0; text-align: center; margin-bottom: 24px; }
    .alert-error {
      background: rgba(239,68,68,.1); border: 1px solid #ef4444; border-radius: 6px;
      padding: 10px 14px; color: #fca5a5; font-size: 13px; margin-bottom: 16px;
    }
    .auth-form { display: flex; flex-direction: column; gap: 16px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field label { font-size: 13px; font-weight: 500; color: #94a3b8; }
    .field input {
      background: #0f1117; border: 1px solid #2a3347; border-radius: 6px;
      padding: 10px 12px; color: #e2e8f0; font-size: 14px; outline: none;
      transition: border-color .15s;
    }
    .field input:focus { border-color: #6366f1; }
    .field-error { font-size: 12px; color: #f87171; }
    .btn-primary {
      background: #6366f1; color: #fff; border: none; border-radius: 6px;
      padding: 11px; font-size: 14px; font-weight: 600; cursor: pointer;
      transition: background .15s; margin-top: 4px;
    }
    .btn-primary:hover:not(:disabled) { background: #5558e3; }
    .btn-primary:disabled { opacity: .6; cursor: not-allowed; }
    .auth-footer { text-align: center; font-size: 13px; color: #64748b; margin-top: 20px; }
    .auth-footer a { color: #818cf8; text-decoration: none; }
  `],
})
export class LoginComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error   = signal<string | null>(null);

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.error.set(null);

    const { email, password } = this.form.value;
    this.auth.login(email!, password!).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.error.set(err?.error?.error ?? 'Login failed');
        this.loading.set(false);
      },
    });
  }
}
