import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { asyncHandler } from '../../shared/async-handler';
import { AnalyticsRepository } from './analytics.repository';

const router  = Router();
const repo    = new AnalyticsRepository();

router.use(authenticate);

router.get('/projects/:projectId/summary', asyncHandler(async (req, res) => {
  const summary = await repo.getProjectSummary(req.params.projectId);
  res.json({ summary });
}));

router.get('/projects/:projectId/completion', asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const data = await repo.getCompletionByMember(
    req.params.projectId,
    new Date(from as string),
    new Date(to   as string),
  );
  res.json({ data });
}));

export const analyticsRoutes = router;
