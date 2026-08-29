import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProjectsStore } from '../../store/projects.store';
import { NotificationService } from '../../core/services/notification.service';
import { SocketService } from '../../core/services/socket.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <!-- Sidebar -->
      <nav class="sidebar">
        <div class="sidebar-header">
          <div class="logo">
            <div class="logo-icon">TF</div>
            <div class="logo-name">TaskForge</div>
          </div>
          <div class="logo-sub">Enterprise PM App</div>
        </div>

        <div class="nav-section">
          <div class="nav-label">Navigation</div>
          <a class="nav-item" routerLink="/dashboard" routerLinkActive="active">
            <span class="nav-dot indigo"></span>Dashboard
          </a>
          <a class="nav-item" routerLink="/projects" routerLinkActive="active">
            <span class="nav-dot teal"></span>Projects
          </a>
          <a class="nav-item" routerLink="/tasks" routerLinkActive="active">
            <span class="nav-dot purple"></span>My Tasks
          </a>
          @if (auth.currentUser()?.role === 'admin') {
            <a class="nav-item" routerLink="/admin" routerLinkActive="active">
              <span class="nav-dot red"></span>Admin
            </a>
          }
        </div>

        <div class="nav-section" style="margin-top: auto">
          <div class="nav-item" style="cursor:pointer; color: var(--text3)" (click)="logout()">
            <span class="nav-dot" style="background:#64748b"></span>
            Sign out ({{ auth.currentUser()?.name }})
          </div>
        </div>
      </nav>

      <!-- Main -->
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .shell { display: flex; min-height: 100vh; background: var(--bg, #0f1117); }
    .sidebar {
      width: 240px; min-width: 240px; background: var(--bg2, #161b27);
      border-right: 1px solid var(--border, #2a3347); display: flex; flex-direction: column;
      height: 100vh; position: sticky; top: 0; overflow-y: auto; padding-bottom: 16px;
    }
    .sidebar-header { padding: 20px 16px 12px; border-bottom: 1px solid var(--border, #2a3347); margin-bottom: 8px; }
    .logo { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
    .logo-icon {
      width: 32px; height: 32px; background: #6366f1; border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; font-weight: 700; color: #fff;
    }
    .logo-name { font-size: 15px; font-weight: 700; color: #e2e8f0; }
    .logo-sub  { font-size: 11px; color: #64748b; margin-left: 42px; }
    .nav-section { padding: 8px; }
    .nav-label { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #64748b; padding: 0 8px; margin-bottom: 4px; }
    .nav-item {
      display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 6px;
      text-decoration: none; color: #94a3b8; font-size: 13px; transition: all .15s;
      cursor: pointer; user-select: none;
    }
    .nav-item:hover { background: #1e2535; color: #e2e8f0; }
    .nav-item.active { background: rgba(99,102,241,.1); color: #818cf8; font-weight: 500; }
    .nav-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .nav-dot.indigo  { background: #6366f1; }
    .nav-dot.teal    { background: #14b8a6; }
    .nav-dot.purple  { background: #a855f7; }
    .nav-dot.red     { background: #ef4444; }
    .main-content { flex: 1; overflow-y: auto; }
  `],
})
export class ShellComponent implements OnInit {
  auth              = inject(AuthService);
  private projects  = inject(ProjectsStore);
  private notifs    = inject(NotificationService);
  private sockets   = inject(SocketService);

  ngOnInit() {
    this.projects.loadProjects();
    this.sockets.connect();
    this.notifs.connect();
  }

  logout() { this.auth.logout(); }
}
