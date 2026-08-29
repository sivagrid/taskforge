import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProjectsStore } from '../../store/projects.store';
import { TasksStore } from '../../store/tasks.store';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="eyebrow">Welcome back</div>
        <h1 class="page-title">{{ auth.currentUser()?.name }}'s Dashboard</h1>
        <p class="page-desc">Here's what's happening across your projects today.</p>
      </div>

      <!-- Stats row -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">{{ projects.activeProjects().length }}</div>
          <div class="stat-label">Active Projects</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ tasks.totalCount() }}</div>
          <div class="stat-label">Total Tasks</div>
        </div>
        <div class="stat-card" style="border-color: rgba(245,158,11,.3)">
          <div class="stat-value" style="color:#f59e0b">{{ tasks.overdueCount() }}</div>
          <div class="stat-label">Overdue</div>
        </div>
        <div class="stat-card" style="border-color: rgba(34,197,94,.3)">
          <div class="stat-value" style="color:#22c55e">{{ doneTasks() }}</div>
          <div class="stat-label">Done This Sprint</div>
        </div>
      </div>

      <!-- Recent projects -->
      <div class="section">
        <div class="section-header">
          <h2>Your projects</h2>
          <a routerLink="/projects" class="see-all">See all →</a>
        </div>
        @if (projects.loading()) {
          <div class="loading">Loading projects...</div>
        } @else {
          <div class="project-grid">
            @for (p of projects.activeProjects().slice(0, 6); track p._id) {
              <a [routerLink]="['/projects', p._id]" class="project-card">
                <div class="project-name">{{ p.name }}</div>
                <div class="project-meta">{{ p.members.length + 1 }} members</div>
              </a>
            } @empty {
              <div class="empty-state">
                No projects yet.
                <a routerLink="/projects">Create your first →</a>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px 40px; max-width: 900px; color: #e2e8f0; }
    .page-header { margin-bottom: 28px; }
    .eyebrow { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #818cf8; margin-bottom: 8px; }
    .page-title { font-size: 26px; font-weight: 700; margin-bottom: 8px; }
    .page-desc { font-size: 14px; color: #94a3b8; }

    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 32px; }
    .stat-card {
      background: #161b27; border: 1px solid #2a3347; border-radius: 8px; padding: 20px;
      display: flex; flex-direction: column; gap: 6px;
    }
    .stat-value { font-size: 28px; font-weight: 700; color: #818cf8; }
    .stat-label { font-size: 12px; color: #64748b; font-weight: 500; }

    .section { margin-top: 8px; }
    .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
    .section-header h2 { font-size: 16px; font-weight: 600; }
    .see-all { font-size: 13px; color: #818cf8; text-decoration: none; }

    .project-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
    .project-card {
      background: #161b27; border: 1px solid #2a3347; border-radius: 8px; padding: 16px;
      text-decoration: none; transition: all .15s; display: block;
    }
    .project-card:hover { border-color: #6366f1; background: #1e2535; }
    .project-name { font-size: 14px; font-weight: 600; color: #e2e8f0; margin-bottom: 6px; }
    .project-meta { font-size: 12px; color: #64748b; }

    .loading { color: #64748b; font-size: 13px; }
    .empty-state { font-size: 13px; color: #64748b; }
    .empty-state a { color: #818cf8; text-decoration: none; }
  `],
})
export class DashboardComponent implements OnInit {
  auth     = inject(AuthService);
  projects = inject(ProjectsStore);
  tasks    = inject(TasksStore);

  doneTasks = this.tasks.tasksByStatus
    ? () => this.tasks.tasksByStatus()['done']?.length ?? 0
    : signal(0);

  ngOnInit() {
    this.projects.loadProjects();
  }
}
