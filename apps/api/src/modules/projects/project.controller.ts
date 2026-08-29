import { Request, Response } from 'express';
import { ProjectService } from './project.service';
import { ProjectRepository } from './project.repository';

const service = new ProjectService(new ProjectRepository());

export const projectController = {
  async list(req: Request, res: Response) {
    const projects = await service.getProjects(req.user!.id);
    res.json({ projects });
  },

  async getOne(req: Request, res: Response) {
    const project = await service.getProjectById(req.params.id);
    res.json({ project });
  },

  async create(req: Request, res: Response) {
    const project = await service.createProject(req.body, req.user!.id);
    res.status(201).json({ project });
  },

  async update(req: Request, res: Response) {
    const project = await service.updateProject(
      req.params.id, req.body, req.user!.id, req.user!.role,
    );
    res.json({ project });
  },

  async addMember(req: Request, res: Response) {
    const { userId, role } = req.body;
    const project = await service.addMember(req.params.id, userId, role);
    res.json({ project });
  },

  async removeMember(req: Request, res: Response) {
    const project = await service.removeMember(req.params.id, req.params.userId);
    res.json({ project });
  },
};
