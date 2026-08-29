import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TasksStore, TaskStatus } from '../../../store/tasks.store';
import { TaskService } from '../../../core/services/task.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="eyebrow">Tasks</div>
        <h1 class="page-title">My Tasks</h1>
        <p class="page-desc">All tasks assigned to you across projects.</p>
      </div>

      <!-- Search + filters -->
      <div class="toolbar">
        <input
          class="search-input"
          placeholder="Search tasks..."
          [ngModel]="searchTerm()"
          (ngModelChange)="onSearch($event)"
        />
        <div class="filters">
          @for (f of filters; track f.value) {
            <button
              class="filter-btn"
              [class.active]="store.filter().status === f.value"
              (click)="store.setFilter(f.value)"
            >{{ f.label }}</button>
          }
        </div>
      </div>

      <!-- Loading -->
      @if (store.loading()) {
        <div class="loading">Loading tasks...</div>
      } @else {
        <div class="task-list">
          @for (task of store.filteredTasks(); track task._id) {
            <div class="task-row">
              <span class="task-status" [attr.data-status]="task.status">
                {{ task.status.replace('_', ' ') }}
              </span>
              <span class="task-title">{{ task.title }}</span>
              <span class="task-priority" [attr.data-priority]="task.priority">{{ task.priority }}</span>
              @if (task.dueDate) {
                <span class="task-due" [class.overdue]="isPast(task.dueDate)">
                  {{ task.dueDate | date:'MMM d' }}
                </span>
              }
            </div>
          } @empty {
            <div class="empty-state">No tasks found.</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page { padding: 32px 40px; max-width: 900px; color: #e2e8f0; }
    .page-header { margin-bottom: 24px; }
    .eyebrow { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #818cf8; margin-bottom: 8px; }
    .page-title { font-size: 26px; font-weight: 700; margin-bottom: 8px; }
    .page-desc  { font-size: 14px; color: #94a3b8; }

    .toolbar { display: flex; gap: 12px; align-items: center; margin-bottom: 20px; flex-wrap: wrap; }
    .search-input {
      background: #161b27; border: 1px solid #2a3347; border-radius: 6px;
      padding: 8px 12px; color: #e2e8f0; font-size: 14px; outline: none; width: 240px;
    }
    .search-input:focus { border-color: #6366f1; }

    .filters { display: flex; gap: 6px; }
    .filter-btn {
      background: transparent; border: 1px solid #2a3347; border-radius: 6px;
      padding: 6px 12px; font-size: 12px; color: #64748b; cursor: pointer; transition: all .15s;
    }
    .filter-btn:hover  { color: #94a3b8; border-color: #3a4560; }
    .filter-btn.active { background: rgba(99,102,241,.1); border-color: #6366f1; color: #818cf8; }

    .task-list { display: flex; flex-direction: column; gap: 8px; }
    .task-row {
      background: #161b27; border: 1px solid #2a3347; border-radius: 8px;
      padding: 12px 16px; display: flex; align-items: center; gap: 12px;
    }
    .task-title { flex: 1; font-size: 14px; color: #e2e8f0; }

    .task-status, .task-priority {
      font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 10px;
      text-transform: uppercase; letter-spacing: .04em; white-space: nowrap;
    }
    .task-status[data-status="todo"]        { background: rgba(100,116,139,.15); color: #94a3b8; }
    .task-status[data-status="in_progress"] { background: rgba(99,102,241,.15);  color: #818cf8; }
    .task-status[data-status="review"]      { background: rgba(245,158,11,.15);  color: #f59e0b; }
    .task-status[data-status="done"]        { background: rgba(34,197,94,.15);   color: #22c55e; }
    .task-priority[data-priority="critical"] { background: rgba(239,68,68,.15);  color: #f87171; }
    .task-priority[data-priority="high"]     { background: rgba(245,158,11,.15); color: #f59e0b; }
    .task-priority[data-priority="medium"]   { background: rgba(99,102,241,.15); color: #818cf8; }
    .task-priority[data-priority="low"]      { background: rgba(34,197,94,.15);  color: #22c55e; }

    .task-due { font-size: 12px; color: #64748b; white-space: nowrap; }
    .task-due.overdue { color: #f87171; }
    .loading, .empty-state { font-size: 13px; color: #64748b; padding: 16px 0; }
  `],
})
export class TaskListComponent implements OnInit {
  store          = inject(TasksStore);
  private service = inject(TaskService);
  private auth    = inject(AuthService);

  searchTerm = signal('');

  filters: Array<{ label: string; value: TaskStatus | 'all' }> = [
    { label: 'All',        value: 'all' },
    { label: 'To Do',      value: 'todo' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'In Review',  value: 'review' },
    { label: 'Done',       value: 'done' },
  ];

  ngOnInit() {
    const userId = this.auth.currentUser()?.id;
    if (userId) this.store.loadTasks('', { assigneeId: userId });
  }

  onSearch(term: string) {
    this.searchTerm.set(term);
    if (term.length >= 2) this.service.search(term);
  }

  isPast(dateStr: string): boolean {
    return new Date(dateStr) < new Date();
  }
}
