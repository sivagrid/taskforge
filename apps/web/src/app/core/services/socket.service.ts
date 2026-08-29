import { Injectable, inject, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { fromEvent } from 'rxjs';
import { TokenService } from '../token.service';
import { TasksStore } from '../../store/tasks.store';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {
  private socket!: Socket;
  private tasksStore   = inject(TasksStore);
  private tokenService = inject(TokenService);

  connect() {
    this.socket = io(environment.wsUrl, {
      auth:       { token: this.tokenService.getAccessToken() },
      transports: ['websocket'],
    });

    this.socket.on('connect',    () => console.log('Socket connected'));
    this.socket.on('disconnect', () => console.log('Socket disconnected'));
  }

  joinProject(projectId: string) {
    if (!this.socket) return;
    this.socket.emit('join:project', projectId);

    // Merge task events into the signal store
    fromEvent<any>(this.socket, 'task:updated').subscribe(task =>
      this.tasksStore.upsertTask(task),
    );
    fromEvent<any>(this.socket, 'task:created').subscribe(task =>
      this.tasksStore.addTask(task),
    );
    fromEvent<string>(this.socket, 'task:deleted').subscribe(id =>
      this.tasksStore.removeTask(id),
    );
  }

  leaveProject(projectId: string) {
    this.socket?.emit('leave:project', projectId);
  }

  ngOnDestroy() {
    this.socket?.disconnect();
  }
}
