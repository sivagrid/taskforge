import { TaskRepository } from './task.repository';
import { NotFoundError, ForbiddenError } from '../../shared/errors';
import { CreateTaskDto, UpdateTaskDto } from './task.dto';

export class TaskService {
  constructor(private readonly repo: TaskRepository) {}

  async getTasksByProject(projectId: string, filter: any) {
    return this.repo.findByProject({ projectId, ...filter });
  }

  async getTaskById(id: string) {
    const task = await this.repo.findById(id);
    if (!task) throw new NotFoundError('Task');
    return task;
  }

  async search(projectId: string, q: string) {
    return this.repo.search(projectId, q);
  }

  async createTask(data: CreateTaskDto, reporterId: string) {
    return this.repo.create({ ...data, reporterId } as any);
  }

  async updateTask(id: string, data: UpdateTaskDto, requesterId: string, requesterRole: string) {
    const task = await this.getTaskById(id);

    // Business rule: only assignee, reporter, or admin/manager can update
    const canEdit =
      ['admin', 'manager'].includes(requesterRole) ||
      (task as any).reporterId.toString() === requesterId ||
      (task as any).assigneeId?.toString() === requesterId;

    if (!canEdit) throw new ForbiddenError('Cannot edit this task');
    return this.repo.update(id, data as any);
  }

  async deleteTask(id: string, requesterId: string, requesterRole: string) {
    if (requesterRole !== 'admin') throw new ForbiddenError('Only admins can delete tasks');
    const task = await this.getTaskById(id);
    return this.repo.delete((task as any)._id.toString());
  }

  async addAttachment(taskId: string, attachment: any) {
    return this.repo.addAttachment(taskId, attachment);
  }
}
