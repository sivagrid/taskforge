import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Subject, debounceTime, switchMap, retry, shareReplay, startWith } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { environment } from '../../../environments/environment';
import { Task } from '../../store/tasks.store';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);

  // Search: debounce keystrokes, cancel in-flight request on new term
  private searchTerm$ = new Subject<string>();

  readonly results$ = this.searchTerm$.pipe(
    debounceTime(300),           // wait 300ms after last keystroke
    switchMap(term => {          // cancel previous HTTP call if new term arrives
      const params = new HttpParams().set('q', term);
      return this.http.get<Task[]>(`${environment.apiUrl}/tasks/search`, { params }).pipe(
        retry({ count: 2, delay: 1000 }), // retry twice on failure
      );
    }),
    startWith([]),               // emit empty array immediately (no loading flash)
    shareReplay(1),              // share subscription — avoids duplicate requests
  );

  // Convert to signal for template binding — no async pipe needed
  readonly searchResults = toSignal(this.results$, { initialValue: [] as Task[] });

  search(term: string) { this.searchTerm$.next(term); }

  getByProject(projectId: string) {
    return this.http.get<{ tasks: Task[] }>(`${environment.apiUrl}/tasks?projectId=${projectId}`);
  }

  getById(id: string) {
    return this.http.get<{ task: Task }>(`${environment.apiUrl}/tasks/${id}`);
  }

  create(data: any) {
    return this.http.post<{ task: Task }>(`${environment.apiUrl}/tasks`, data);
  }

  update(id: string, data: any) {
    return this.http.patch<{ task: Task }>(`${environment.apiUrl}/tasks/${id}`, data);
  }

  updateStatus(id: string, status: string) {
    return this.http.patch(`${environment.apiUrl}/tasks/${id}`, { status });
  }

  delete(id: string) {
    return this.http.delete(`${environment.apiUrl}/tasks/${id}`);
  }
}
