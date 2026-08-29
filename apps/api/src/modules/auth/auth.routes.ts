import { Router } from 'express';
import { asyncHandler } from '../../shared/async-handler';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/authenticate';
import { authController } from './auth.controller';
import { registerSchema, loginSchema } from './auth.dto';

const router = Router();

router.post('/register', validate(registerSchema), asyncHandler(authController.register));
router.post('/login',    validate(loginSchema),    asyncHandler(authController.login));
router.post('/refresh',                            asyncHandler(authController.refresh));
router.post('/logout',   authenticate,             asyncHandler(authController.logout));
router.get('/me',        authenticate,             asyncHandler(authController.me));

export const authRoutes = router;
