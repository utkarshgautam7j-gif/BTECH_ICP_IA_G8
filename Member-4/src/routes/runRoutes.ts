import { RequestHandler, Router } from 'express';
import { Role } from '@autodev/shared';
import { getRunById, listRuns, triggerRun } from '../controllers/runController';

export function createRunRoutes(
  requireAuth: RequestHandler,
  requireProjectMember: (allowedRoles?: Role[]) => RequestHandler,
  getToken?: (projectId: string) => Promise<string | null>
): Router {
  const router = Router({ mergeParams: true });

  router.use(requireAuth);

  router.post('/', requireProjectMember([Role.Owner, Role.Admin]), (req, res) =>
    triggerRun(req, res, getToken)
  );
  router.get('/', requireProjectMember(), listRuns);
  router.get('/:runId', requireProjectMember(), getRunById);

  return router;
}
