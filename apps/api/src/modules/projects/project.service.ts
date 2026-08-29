import { ProjectRepository } from './project.repository';
import { NotFoundError, ForbiddenError } from '../../shared/errors';
import { CreateProjectDto, UpdateProjectDto } from './project.dto';

export class ProjectService {
  constructor(private readonly repo: ProjectRepository) {}

  async getProjects(userId: string) {
    return this.repo.findByUser(userId);
  }

  async getProjectById(id: string) {
    const project = await this.repo.findById(id);
    if (!project) throw new NotFoundError('Project');
    return project;
  }

  async createProject(data: CreateProjectDto, ownerId: string) {
    return this.repo.create({ ...data, ownerId } as any);
  }

  async updateProject(id: string, data: UpdateProjectDto, requesterId: string, requesterRole: string) {
    const project = await this.getProjectById(id);
    const isOwnerOrAdmin =
      (project as any).ownerId.toString() === requesterId ||
      requesterRole === 'admin';
    if (!isOwnerOrAdmin) throw new ForbiddenError('Only project owner or admin can update');
    return this.repo.update(id, data as any);
  }

  async addMember(projectId: string, userId: string, role: string) {
    return this.repo.addMember(projectId, userId, role);
  }

  async removeMember(projectId: string, userId: string) {
    return this.repo.removeMember(projectId, userId);
  }
}
