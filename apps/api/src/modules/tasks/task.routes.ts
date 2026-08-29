import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../shared/async-handler';
import { taskController } from './task.controller';
import { createTaskSchema, updateTaskSchema } from './task.dto';

const router = Router();

router.use(authenticate); // all task routes require auth

router.get('/search', asyncHandler(taskController.search));
router.get('/',       asyncHandler(taskController.list));
router.post('/',
  authorize('manager', 'admin'),
  validate(createTaskSchema),
  asyncHandler(taskController.create),
);
router.get('/:id',    asyncHandler(taskController.getOne));
router.patch('/:id',
  validate(updateTaskSchema),
  asyncHandler(taskController.update),
);
router.delete('/:id',
  authorize('admin'),
  asyncHandler(taskController.delete),
);

export const taskRoutes = router;
