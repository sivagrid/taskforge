import { z } from 'zod';

export const createProjectSchema = z.object({
  name:        z.string().min(1).max(200),
  description: z.string().max(5000).optional(),
});

export const updateProjectSchema = z.object({
  name:        z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional(),
  status:      z.enum(['active', 'archived']).optional(),
});

export const addMemberSchema = z.object({
  userId: z.string().min(1),
  role:   z.enum(['manager', 'member', 'viewer']).default('member'),
});

export type CreateProjectDto = z.infer<typeof createProjectSchema>;
export type UpdateProjectDto = z.infer<typeof updateProjectSchema>;
