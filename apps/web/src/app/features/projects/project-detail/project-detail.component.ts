import { Component, inject, input, OnInit, OnDestroy, PLATFORM_ID, signal, afterNextRender } from '@angular/core';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { TasksStore } from '../../../store/tasks.store';
import { SocketService } from '../../../core/services/socket.service';
import { KanbanComponent } from '../kanban/kanban.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [KanbanComponent, DatePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="eyebrow">Project</div>
        <h1 class="page-title">Project Board</h1>
      </div>

      <div class="tabs">
        <button class="tab" [class.active]="activeTab() === 'kanban'" (click)="activeTab.set('kanban')">
          Kanban Board
        </button>
        <button class="tab" [class.active]="activeTab() === 'list'" (click)="activeTab.set('list')">
          Task List
        </button>
      </div>

      @if (activeTab() === 'kanban') {
        <tf-kanban [projectId]="id()" />
      } @else {
        <div class="task-list">
          @for (task of tasks.filteredTasks(); track task._id) {
            <div class="task-row">
              <span class="task-status" [attr.data-status]="task.status">{{ task.status }}</span>
              <span class="task-title">{{ task.title }}</span>
              <span class="task-priority" [attr.data-priority]="task.priority">{{ task.priority }}</span>
              @if (task.dueDate) {
                <span class="task-due">{{ task.dueDate | date:'MMM d' }}</span>
              }
            </div>
          } @empty {
            <div class="empty-state">No tasks yet.</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page { padding: 32px 40px; color: #e2e8f0; }
    .page-header { margin-bottom: 24px; }
    .eyebrow { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #818cf8; margin-bottom: 8px; }
    .page-title { font-size: 26px; font-weight: 700; }
    .tabs { display: flex; gap: 4px; margin-bottom: 24px; }
    .tab {
      background: transparent; border: 1px solid #2a3347; border-radius: 6px;
      padding: 8px 16px; font-size: 13px; font-weight: 500; color: #94a3b8; cursor: pointer; transition: all .15s;
    }
    .tab.active { background: rgba(99,102,241,.1); border-color: #6366f1; color: #818cf8; }
    .task-list { display: flex; flex-direction: column; gap: 8px; }
    .task-row {
      background: #161b27; border: 1px solid #2a3347; border-radius: 8px;
      padding: 12px 16px; display: flex; align-items: center; gap: 12px;
    }
    .task-title { flex: 1; font-size: 14px; }
    .task-status, .task-priority {
      font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 10px;
      text-transform: uppercase; letter-spacing: .04em;
    }
    .task-status[data-status="todo"]        { background: rgba(100,116,139,.15); color: #94a3b8; }
    .task-status[data-status="in_progress"] { background: rgba(99,102,241,.15);  color: #818cf8; }
    .task-status[data-status="review"]      { background: rgba(245,158,11,.15);  color: #f59e0b; }
    .task-status[data-status="done"]        { background: rgba(34,197,94,.15);   color: #22c55e; }
    .task-priority[data-priority="critical"] { background: rgba(239,68,68,.15);  color: #f87171; }
    .task-priority[data-priority="high"]     { background: rgba(245,158,11,.15); color: #f59e0b; }
    .task-priority[data-priority="medium"]   { background: rgba(99,102,241,.15); color: #818cf8; }
    .task-priority[data-priority="low"]      { background: rgba(34,197,94,.15);  color: #22c55e; }
    .task-due { font-size: 12px; color: #64748b; }
    .empty-state { font-size: 13px; color: #64748b; padding: 16px 0; }
  `],
})
export class ProjectDetailComponent implements OnInit, OnDestroy {
  // Route param as @Input() via withComponentInputBinding
  id = input.required<string>();

  tasks           = inject(TasksStore);
  private sockets = inject(SocketService);
  private platform = inject(PLATFORM_ID);

  activeTab = signal<'kanban' | 'list'>('kanban');

  constructor() {
    // afterNextRender: only runs in browser, after first render
    afterNextRender(() => {
      if (isPlatformBrowser(this.platform)) {
        this.sockets.joinProject(this.id());
      }
    });
  }

  ngOnInit() {
    this.tasks.loadTasks(this.id());
  }

  ngOnDestroy() {
    this.sockets.leaveProject(this.id());
  }
}
