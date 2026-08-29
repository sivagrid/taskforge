import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:16px;color:#94a3b8">
      <div style="font-size:64px;font-weight:700;color:#6366f1">404</div>
      <div style="font-size:20px;font-weight:600;color:#e2e8f0">Page not found</div>
      <a routerLink="/dashboard" style="color:#6366f1;text-decoration:none">← Back to dashboard</a>
    </div>
  `,
})
export class NotFoundComponent {}
