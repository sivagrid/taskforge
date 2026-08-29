import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Project } from '../../store/projects.store';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);

  getAll() {
    return this.http.get<{ projects: Project[] }>(`${environment.apiUrl}/projects`);
  }

  getById(id: string) {
    return this.http.get<{ project: Project }>(`${environment.apiUrl}/projects/${id}`);
  }

  create(data: { name: string; description?: string }) {
    return this.http.post<{ project: Project }>(`${environment.apiUrl}/projects`, data);
  }

  update(id: string, data: any) {
    return this.http.patch<{ project: Project }>(`${environment.apiUrl}/projects/${id}`, data);
  }

  addMember(projectId: string, userId: string, role: string) {
    return this.http.post(`${environment.apiUrl}/projects/${projectId}/members`, { userId, role });
  }

  removeMember(projectId: string, userId: string) {
    return this.http.delete(`${environment.apiUrl}/projects/${projectId}/members/${userId}`);
  }

  getSummary(projectId: string) {
    return this.http.get(`${environment.apiUrl}/analytics/projects/${projectId}/summary`);
  }
}
