import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Project {
  _id:         string;
  name:        string;
  description?: string;
  ownerId:     any;
  members:     Array<{ userId: any; role: string }>;
  status:      'active' | 'archived';
  createdAt:   string;
  updatedAt:   string;
}

@Injectable({ providedIn: 'root' })
export class ProjectsStore {
  private http = inject(HttpClient);

  private readonly _projects = signal<Project[]>([]);
  private readonly _loading  = signal(false);
  private readonly _selected = signal<Project | null>(null);

  readonly projects        = this._projects.asReadonly();
  readonly loading         = this._loading.asReadonly();
  readonly selectedProject = this._selected.asReadonly();

  readonly activeProjects = computed(() =>
    this._projects().filter(p => p.status === 'active'),
  );

  async loadProjects() {
    this._loading.set(true);
    try {
      const { projects } = await firstValueFrom(
        this.http.get<{ projects: Project[] }>(`${environment.apiUrl}/projects`),
      );
      this._projects.set(projects);
    } finally {
      this._loading.set(false);
    }
  }

  selectProject(project: Project | null) {
    this._selected.set(project);
  }

  upsertProject(project: Project) {
    this._projects.update(ps => {
      const idx = ps.findIndex(p => p._id === project._id);
      return idx >= 0 ? ps.map(p => p._id === project._id ? project : p) : [...ps, project];
    });
  }
}
