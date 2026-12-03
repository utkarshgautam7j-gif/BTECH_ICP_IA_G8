import { Response, NextFunction } from 'express';
import { Role } from '@autodev/shared';
import { ProjectModel, ProjectDocument } from '../models/Project';
import { AuthenticatedRequest } from './auth';
import { sendError } from '../utils/apiResponse';

export interface ProjectRequest extends AuthenticatedRequest {
  project?: ProjectDocument;
}

export function requireProjectMember(allowedRoles?: Role[]) {
  return async (req: ProjectRequest, res: Response, next: NextFunction): Promise<void> => {
    const projectId = req.params.projectId || req.params.id || req.body?.projectId;
    if (!projectId) {
      sendError(res, 'BAD_REQUEST', 'Project ID is required.', 400);
      return;
    }

    const project = await ProjectModel.findById(projectId);
    if (!project) {
      sendError(res, 'NOT_FOUND', 'Project not found.', 404);
      return;
    }

    const userId = req.user?.id;
    if (!userId) {
      sendError(res, 'UNAUTHORIZED', 'Authentication required.', 401);
      return;
    }

    const isOwner = project.ownerId.toString() === userId;
    const member = project.members.find((m) => m.userId === userId);
    const effectiveRole = isOwner ? Role.Owner : member?.role;

    if (!effectiveRole) {
      sendError(res, 'FORBIDDEN', 'You are not a member of this project.', 403);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(effectiveRole)) {
      sendError(res, 'FORBIDDEN', 'Insufficient project permissions.', 403);
      return;
    }

    req.project = project;
    next();
  };
}
