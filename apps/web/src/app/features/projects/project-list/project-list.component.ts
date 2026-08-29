import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProjectsStore } from '../../../store/projects.store';
import { ProjectService } from '../../../core/services/project.service';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="eyebrow">Projects</div>
        <h1 class="page-title">All Projects</h1>
        <p class="page-desc">Manage your team's work across all active projects.</p>
      </div>

      <!-- Create project form -->
      @if (showCreate()) {
        <div class="create-card">
          <h3>New Project</h3>
          <form [formGroup]="createForm" (ngSubmit)="createProject()" class="create-form">
            <input formControlName="name" placeholder="Project name" class="tf-input" />
            <input formControlName="description" placeholder="Description (optional)" class="tf-input" />
            <div class="form-actions">
              <button type="submit" class="btn-primary" [disabled]="createForm.invalid || creating()">
                {{ creating() ? 'Creating...' : 'Create' }}
              </button>
              <button type="button" class="btn-ghost" (click)="showCreate.set(false)">Cancel</button>
            </div>
          </form>
        </div>
      } @else {
        <button class="btn-primary" (click)="showCreate.set(true)" style="margin-bottom:24px">
          + New Project
        </button>
      }

      <!-- Projects grid -->
      @if (store.loading()) {
        <div class="loading">Loading projects...</div>
      } @else {
        <div class="project-grid">
          @for (p of store.projects(); track p._id) {
            <a [routerLink]="['/projects', p._id]" class="project-card">
              <div class="project-header">
                <div class="project-avatar">{{ p.name[0].toUpperCase() }}</div>
                <div class="project-status" [class.archived]="p.status === 'archived'">
                  {{ p.status }}
                </div>
              </div>
              <div class="project-name">{{ p.name }}</div>
              @if (p.description) {
                <div class="project-desc">{{ p.description }}</div>
              }
              <div class="project-footer">
                <span>{{ p.members.length + 1 }} members</span>
              </div>
            </a>
          } @empty {
            <div class="empty-state">No projects yet. Create your first one!</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page { padding: 32px 40px; max-width: 900px; color: #e2e8f0; }
    .page-header { margin-bottom: 28px; }
    .eyebrow { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #818cf8; margin-bottom: 8px; }
    .page-title { font-size: 26px; font-weight: 700; margin-bottom: 8px; }
    .page-desc { font-size: 14px; color: #94a3b8; }

    .create-card {
      background: #161b27; border: 1px solid #2a3347; border-radius: 8px; padding: 20px; margin-bottom: 24px;
    }
    .create-card h3 { font-size: 14px; font-weight: 600; margin-bottom: 16px; }
    .create-form { display: flex; flex-direction: column; gap: 10px; }
    .form-actions { display: flex; gap: 8px; }

    .project-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .project-card {
      background: #161b27; border: 1px solid #2a3347; border-radius: 8px; padding: 20px;
      text-decoration: none; transition: all .15s; display: flex; flex-direction: column; gap: 8px;
    }
    .project-card:hover { border-color: #6366f1; background: #1e2535; }
    .project-header { display: flex; align-items: center; justify-content: space-between; }
    .project-avatar {
      width: 36px; height: 36px; background: rgba(99,102,241,.2); border-radius: 8px;
      display: flex; align-items: center; justify-content: center; font-size: 16px;
      font-weight: 700; color: #818cf8;
    }
    .project-status {
      font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em;
      color: #22c55e; background: rgba(34,197,94,.1); padding: 2px 8px; border-radius: 10px;
    }
    .project-status.archived { color: #64748b; background: rgba(100,116,139,.1); }
    .project-name { font-size: 15px; font-weight: 600; color: #e2e8f0; }
    .project-desc { font-size: 13px; color: #64748b; line-height: 1.5; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .project-footer { font-size: 12px; color: #64748b; margin-top: auto; }

    .tf-input {
      background: #0f1117; border: 1px solid #2a3347; border-radius: 6px;
      padding: 9px 12px; color: #e2e8f0; font-size: 14px; outline: none; width: 100%;
    }
    .tf-input:focus { border-color: #6366f1; }

    .btn-primary {
      background: #6366f1; color: #fff; border: none; border-radius: 6px;
      padding: 9px 18px; font-size: 14px; font-weight: 600; cursor: pointer;
    }
    .btn-primary:disabled { opacity: .6; cursor: not-allowed; }
    .btn-ghost {
      background: transparent; color: #94a3b8; border: 1px solid #2a3347; border-radius: 6px;
      padding: 9px 18px; font-size: 14px; cursor: pointer;
    }
    .loading { font-size: 13px; color: #64748b; }
    .empty-state { font-size: 13px; color: #64748b; grid-column: 1 / -1; }
  `],
})
export class ProjectListComponent implements OnInit {
  store          = inject(ProjectsStore);
  private service = inject(ProjectService);
  private fb      = inject(FormBuilder);

  showCreate = signal(false);
  creating   = signal(false);

  createForm = this.fb.group({
    name:        ['', Validators.required],
    description: [''],
  });

  ngOnInit() { this.store.loadProjects(); }

  createProject() {
    if (this.createForm.invalid) return;
    this.creating.set(true);
    this.service.create(this.createForm.value as any).subscribe({
      next: ({ project }) => {
        this.store.upsertProject(project);
        this.createForm.reset();
        this.showCreate.set(false);
        this.creating.set(false);
      },
      error: () => this.creating.set(false),
    });
  }
}
