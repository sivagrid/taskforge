import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  template: `
    <div style="padding:32px 40px;color:#e2e8f0">
      <div style="font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#818cf8;margin-bottom:8px">Admin</div>
      <h1 style="font-size:26px;font-weight:700;margin-bottom:8px">Admin Panel</h1>
      <p style="font-size:14px;color:#94a3b8">Manage users, roles, and system settings.</p>
      <div style="margin-top:24px;background:#161b27;border:1px solid #2a3347;border-radius:8px;padding:20px">
        <p style="font-size:13px;color:#64748b">
          Logged in as: <strong style="color:#818cf8">{{ auth.currentUser()?.name }}</strong>
          ({{ auth.currentUser()?.role }})
        </p>
      </div>
    </div>
  `,
})
export class AdminComponent {
  auth = inject(AuthService);
}
