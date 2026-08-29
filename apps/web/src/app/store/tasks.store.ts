import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

export type TaskStatus   = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low'  | 'medium'      | 'high'   | 'critical';

export interface Task {
  _id:         string;
  title:       string;
  description?: string;
  projectId:   string;
  assigneeId?: any;
  reporterId:  any;
  status:      TaskStatus;
  priority:    TaskPriority;
  tags:        string[];
  dueDate?:    string;
  createdAt:   string;
  updatedAt:   string;
}

@Injectable({ providedIn: 'root' })
export class TasksStore {
  private http = inject(HttpClient);

  // --- Primitive signals (source of truth) ---
  private readonly _tasks   = signal<Task[]>([]);
  private readonly _loading = signal(false);
  private readonly _filter  = signal<{ status: TaskStatus | 'all' }>({ status: 'all' });
  private readonly _error   = signal<string | null>(null);

  // --- Public read-only views ---
  readonly loading = this._loading.asReadonly();
  readonly filter  = this._filter.asReadonly();
  readonly error   = this._error.asReadonly();

  // --- Computed signals (auto-update when _tasks or _filter change) ---
  readonly filteredTasks = computed(() => {
    const f = this._filter();
    return f.status === 'all'
      ? this._tasks()
      : this._tasks().filter(t => t.status === f.status);
  });

  readonly tasksByStatus = computed(() => {
    const statuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
    return statuses.reduce((acc, s) => ({
      ...acc,
      [s]: this._tasks().filter(t => t.status === s),
    }), {} as Record<TaskStatus, Task[]>);
  });

  readonly totalCount = computed(() => this._tasks().length);

  readonly overdueCount = computed(() => {
    const now = new Date();
    return this._tasks().filter(
      t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done',
    ).length;
  });

  constructor() {
    // Effect: persist filter preference to localStorage
    effect(() => {
      localStorage.setItem('taskFilter', JSON.stringify(this._filter()));
    });
  }

  // --- Actions ---
  setFilter(status: TaskStatus | 'all') {
    this._filter.update(f => ({ ...f, status }));
  }

  async loadTasks(projectId: string, extraFilter?: Partial<{ status: TaskStatus; assigneeId: string }>) {
    this._loading.set(true);
    this._error.set(null);
    try {
      let params = new HttpParams().set('projectId', projectId);
      if (extraFilter?.status)     params = params.set('status',     extraFilter.status);
      if (extraFilter?.assigneeId) params = params.set('assigneeId', extraFilter.assigneeId);

      const { tasks } = await firstValueFrom(
        this.http.get<{ tasks: Task[] }>(`${environment.apiUrl}/tasks`, { params }),
      );
      this._tasks.set(tasks);
    } catch (err: any) {
      this._error.set(err?.error?.error ?? 'Failed to load tasks');
    } finally {
      this._loading.set(false);
    }
  }

  // Optimistic update: update UI instantly, rollback on error
  async moveTask(taskId: string, newStatus: TaskStatus) {
    const prev = this._tasks();
    this._tasks.update(tasks =>
      tasks.map(t => t._id === taskId ? { ...t, status: newStatus } : t),
    );
    try {
      await firstValueFrom(
        this.http.patch(`${environment.apiUrl}/tasks/${taskId}`, { status: newStatus }),
      );
    } catch {
      this._tasks.set(prev); // rollback
    }
  }

  upsertTask(task: Task) {
    this._tasks.update(tasks => {
      const idx = tasks.findIndex(t => t._id === task._id);
      return idx >= 0
        ? tasks.map(t => t._id === task._id ? task : t)
        : [...tasks, task];
    });
  }

  addTask(task: Task) {
    this._tasks.update(tasks => [...tasks, task]);
  }

  removeTask(taskId: string) {
    this._tasks.update(tasks => tasks.filter(t => t._id !== taskId));
  }
}
