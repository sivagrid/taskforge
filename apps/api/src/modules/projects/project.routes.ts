import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../shared/async-handler';
import { projectController } from './project.controller';
import { createProjectSchema, updateProjectSchema, addMemberSchema } from './project.dto';

const router = Router();

router.use(authenticate);

router.get('/',        asyncHandler(projectController.list));
router.post('/',       validate(createProjectSchema), asyncHandler(projectController.create));
router.get('/:id',     asyncHandler(projectController.getOne));
router.patch('/:id',   validate(updateProjectSchema), asyncHandler(projectController.update));
router.post('/:id/members',           validate(addMemberSchema), asyncHandler(projectController.addMember));
router.delete('/:id/members/:userId', asyncHandler(projectController.removeMember));

export const projectRoutes = router;
