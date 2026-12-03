import { Router } from 'express';
import { Role } from '@autodev/shared';
import {
  addProjectMember,
  connectGitHubToken,
  createProject,
  getGitHubRepositories,
  getProjectById,
  listProjects,
  selectGitHubRepository,
  updateProjectSettings,
} from '../controllers/projectController';
import { requireAuth } from '../middleware/auth';
import { requireProjectMember } from '../middleware/projectAccess';

const router = Router();

router.use(requireAuth);

router.post('/', createProject);
router.get('/', listProjects);
router.get('/:projectId', requireProjectMember(), getProjectById);
router.patch(
  '/:projectId/settings',
  requireProjectMember([Role.Owner, Role.Admin]),
  updateProjectSettings
);
router.post(
  '/:projectId/members',
  requireProjectMember([Role.Owner, Role.Admin]),
  addProjectMember
);
router.post(
  '/:projectId/github/token',
  requireProjectMember([Role.Owner, Role.Admin]),
  connectGitHubToken
);
router.get(
  '/:projectId/github/repos',
  requireProjectMember([Role.Owner, Role.Admin]),
  getGitHubRepositories
);
router.post(
  '/:projectId/github/repo',
  requireProjectMember([Role.Owner, Role.Admin]),
  selectGitHubRepository
);

export default router;
