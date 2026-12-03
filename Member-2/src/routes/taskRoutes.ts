import { RequestHandler, Router } from 'express';
import { Role } from '@autodev/shared';
import {
  createTask,
  listTasks,
  processTaskWithAI,
  updateTask,
} from '../controllers/taskController';

export function createTaskRoutes(
  requireAuth: RequestHandler,
  requireProjectMember: (allowedRoles?: Role[]) => RequestHandler
): Router {
  const router = Router({ mergeParams: true });

  router.use(requireAuth);

  router.post('/', requireProjectMember([Role.Owner, Role.Admin]), createTask);
  router.get('/', requireProjectMember(), listTasks);
  router.patch('/:taskId', requireProjectMember([Role.Owner, Role.Admin]), updateTask);
  router.post('/:taskId/process', requireProjectMember([Role.Owner, Role.Admin]), processTaskWithAI);

  return router;
}
