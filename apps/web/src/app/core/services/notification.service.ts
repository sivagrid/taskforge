import { Injectable, signal, inject } from '@angular/core';
import { TokenService } from '../token.service';
import { environment } from '../../../environments/environment';

export interface AppNotification {
  id:      string;
  type:    'task_assigned' | 'comment_mention' | 'task_updated' | 'task_overdue';
  message: string;
  taskId?: string;
  readAt?: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private tokenService    = inject(TokenService);
  private _notifications  = signal<AppNotification[]>([]);
  private _unreadCount    = signal(0);
  private es: EventSource | null = null;

  readonly notifications = this._notifications.asReadonly();
  readonly unreadCount   = this._unreadCount.asReadonly();

  connect() {
    const token = this.tokenService.getAccessToken();
    this.es = new EventSource(`${environment.apiUrl}/notifications/stream?token=${token}`);

    this.es.addEventListener('notification', (event: MessageEvent) => {
      const notification = JSON.parse(event.data) as AppNotification;
      this._notifications.update(ns => [notification, ...ns]);
      this._unreadCount.update(n => n + 1);
    });

    this.es.onerror = () => {
      console.warn('SSE connection lost, reconnecting...');
    };

    return () => this.disconnect();
  }

  disconnect() {
    this.es?.close();
    this.es = null;
  }

  markAllRead() {
    this._unreadCount.set(0);
  }
}
