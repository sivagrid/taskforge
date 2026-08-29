import { z } from 'zod';

export const createTaskSchema = z.object({
  title:       z.string().min(1).max(500),
  description: z.string().max(10000).optional(),
  projectId:   z.string().min(1),
  assigneeId:  z.string().optional(),
  priority:    z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  tags:        z.array(z.string()).default([]),
  dueDate:     z.string().datetime().optional(),
});

export const updateTaskSchema = z.object({
  title:       z.string().min(1).max(500).optional(),
  description: z.string().max(10000).optional(),
  status:      z.enum(['todo', 'in_progress', 'review', 'done']).optional(),
  priority:    z.enum(['low', 'medium', 'high', 'critical']).optional(),
  assigneeId:  z.string().nullable().optional(),
  tags:        z.array(z.string()).optional(),
  dueDate:     z.string().datetime().nullable().optional(),
});

export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
