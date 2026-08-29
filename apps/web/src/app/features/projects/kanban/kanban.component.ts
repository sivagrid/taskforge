import { Component, inject, input, OnInit } from '@angular/core';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { TasksStore, TaskStatus } from '../../../store/tasks.store';

@Component({
  selector: 'tf-kanban',
  standalone: true,
  imports: [DragDropModule],
  template: `
    <div class="kanban-board">
      @for (col of columns; track col.status) {
        <div
          cdkDropList
          [id]="col.status"
          [cdkDropListData]="store.tasksByStatus()[col.status]"
          [cdkDropListConnectedTo]="columnIds"
          (cdkDropListDropped)="onDrop($event, col.status)"
          class="kanban-column"
        >
          <div class="col-header">
            <span class="col-label">{{ col.label }}</span>
            <span class="col-count">{{ (store.tasksByStatus()[col.status] || []).length }}</span>
          </div>

          @for (task of store.tasksByStatus()[col.status]; track task._id) {
            <div cdkDrag class="task-card">
              <div cdkDragHandle class="drag-handle">⠿</div>
              <div class="task-title">{{ task.title }}</div>
              <div class="task-meta">
                <span class="priority-badge" [attr.data-priority]="task.priority">
                  {{ task.priority }}
                </span>
                @if (task.tags && task.tags.length) {
                  <span class="tag">{{ task.tags[0] }}</span>
                }
              </div>
            </div>
          } @empty {
            <div class="col-empty">Drop tasks here</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .kanban-board {
      display: flex; gap: 16px; overflow-x: auto; padding: 4px 0 16px;
    }
    .kanban-column {
      min-width: 240px; width: 240px; background: #161b27; border: 1px solid #2a3347;
      border-radius: 8px; padding: 12px; flex-shrink: 0; min-height: 400px;
    }
    .col-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
    .col-label  { font-size: 13px; font-weight: 600; color: #94a3b8; }
    .col-count  {
      font-size: 11px; font-weight: 700; background: #252d3d;
      color: #64748b; padding: 2px 7px; border-radius: 10px;
    }
    .task-card {
      background: #1e2535; border: 1px solid #2a3347; border-radius: 6px; padding: 12px;
      margin-bottom: 8px; cursor: grab; transition: box-shadow .15s; position: relative;
    }
    .task-card:active { cursor: grabbing; }
    .task-card:hover  { box-shadow: 0 2px 8px rgba(0,0,0,.3); border-color: #3a4560; }
    .drag-handle { position: absolute; top: 12px; right: 10px; color: #3a4560; font-size: 14px; cursor: grab; }
    .task-title { font-size: 13px; color: #e2e8f0; line-height: 1.4; margin-bottom: 8px; padding-right: 16px; }
    .task-meta  { display: flex; gap: 6px; flex-wrap: wrap; }
    .priority-badge {
      font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 10px;
      text-transform: uppercase; letter-spacing: .04em;
    }
    .priority-badge[data-priority="critical"] { background: rgba(239,68,68,.15);  color: #f87171; }
    .priority-badge[data-priority="high"]     { background: rgba(245,158,11,.15); color: #f59e0b; }
    .priority-badge[data-priority="medium"]   { background: rgba(99,102,241,.15); color: #818cf8; }
    .priority-badge[data-priority="low"]      { background: rgba(34,197,94,.15);  color: #22c55e; }
    .tag {
      font-size: 10px; background: #252d3d; color: #64748b;
      padding: 2px 7px; border-radius: 10px;
    }
    .col-empty { font-size: 12px; color: #3a4560; text-align: center; padding: 20px; }

    /* CDK drag preview */
    .cdk-drag-preview {
      background: #252d3d; border: 1px solid #6366f1; border-radius: 6px;
      padding: 12px; box-shadow: 0 8px 24px rgba(0,0,0,.4);
    }
    .cdk-drag-placeholder { opacity: 0; }
    .cdk-drop-list-dragging .task-card:not(.cdk-drag-placeholder) { transition: transform 250ms cubic-bezier(0, 0, 0.2, 1); }
  `],
})
export class KanbanComponent implements OnInit {
  projectId = input.required<string>();
  store      = inject(TasksStore);

  columns: Array<{ status: TaskStatus; label: string }> = [
    { status: 'todo',        label: 'To Do'       },
    { status: 'in_progress', label: 'In Progress' },
    { status: 'review',      label: 'In Review'   },
    { status: 'done',        label: 'Done'        },
  ];

  columnIds = this.columns.map(c => c.status);

  ngOnInit() {
    this.store.loadTasks(this.projectId());
  }

  async onDrop(event: CdkDragDrop<any[]>, newStatus: TaskStatus) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const task = event.previousContainer.data[event.previousIndex];
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
      // Optimistic update — moves task in store, rollback on error
      await this.store.moveTask(task._id, newStatus);
    }
  }
}
