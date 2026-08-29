import { Request, Response } from 'express';
import { TaskService } from './task.service';
import { TaskRepository } from './task.repository';

const service = new TaskService(new TaskRepository());

export const taskController = {
  async list(req: Request, res: Response) {
    const { projectId, status, assigneeId, priority, cursor, limit } = req.query;
    const tasks = await service.getTasksByProject(projectId as string, {
      status, assigneeId, priority,
      cursor: cursor as string,
      limit:  limit ? parseInt(limit as string) : undefined,
    });
    res.json({ tasks });
  },

  async getOne(req: Request, res: Response) {
    const task = await service.getTaskById(req.params.id);
    res.json({ task });
  },

  async search(req: Request, res: Response) {
    const { projectId, q } = req.query;
    const tasks = await service.search(projectId as string, q as string);
    res.json({ tasks });
  },

  async create(req: Request, res: Response) {
    const task = await service.createTask(req.body, req.user!.id);
    res.status(201).json({ task });
  },

  async update(req: Request, res: Response) {
    const task = await service.updateTask(
      req.params.id,
      req.body,
      req.user!.id,
      req.user!.role,
    );
    res.json({ task });
  },

  async delete(req: Request, res: Response) {
    await service.deleteTask(req.params.id, req.user!.id, req.user!.role);
    res.status(204).send();
  },
};
