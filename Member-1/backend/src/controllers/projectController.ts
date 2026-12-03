import { Response } from 'express';
import { Role } from '@autodev/shared';
import { ProjectModel } from '../models/Project';
import { AuthenticatedRequest } from '../middleware/auth';
import { ProjectRequest } from '../middleware/projectAccess';
import {
  listUserGitHubRepositories,
  saveGitHubToken,
} from '../services/githubConnectionService';
import { sendError, sendSuccess } from '../utils/apiResponse';

export async function createProject(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { name, description } = req.body;
    if (!name) {
      sendError(res, 'VALIDATION_ERROR', 'Project name is required.', 400);
      return;
    }

    const userId = req.user!.id;
    const project = await ProjectModel.create({
      name,
      description: description || '',
      ownerId: userId,
      members: [{ userId, role: Role.Owner }],
    });

    sendSuccess(res, project, 201);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function listProjects(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.id;
    const projects = await ProjectModel.find({
      $or: [{ ownerId: userId }, { 'members.userId': userId }],
    }).sort({ updatedAt: -1 });

    sendSuccess(res, projects);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function getProjectById(req: ProjectRequest, res: Response): Promise<void> {
  sendSuccess(res, req.project);
}

export async function updateProjectSettings(req: ProjectRequest, res: Response): Promise<void> {
  try {
    const { name, description } = req.body;
    const project = req.project!;
    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;
    await project.save();
    sendSuccess(res, project);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function addProjectMember(req: ProjectRequest, res: Response): Promise<void> {
  try {
    const { userId, role } = req.body;
    if (!userId || !Object.values(Role).includes(role)) {
      sendError(res, 'VALIDATION_ERROR', 'Valid userId and role are required.', 400);
      return;
    }

    const project = req.project!;
    const existing = project.members.find((m) => m.userId === userId);
    if (existing) {
      existing.role = role;
    } else {
      project.members.push({ userId, role });
    }

    await project.save();
    sendSuccess(res, project);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function connectGitHubToken(req: ProjectRequest, res: Response): Promise<void> {
  try {
    const { token } = req.body;
    if (!token) {
      sendError(res, 'VALIDATION_ERROR', 'GitHub token is required.', 400);
      return;
    }

    await saveGitHubToken(req.project!._id.toString(), token);
    sendSuccess(res, { message: 'GitHub token encrypted and saved.' });
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function getGitHubRepositories(req: ProjectRequest, res: Response): Promise<void> {
  try {
    const repos = await listUserGitHubRepositories(req.project!._id.toString());
    sendSuccess(res, repos);
  } catch (err) {
    sendError(res, 'GITHUB_ERROR', (err as Error).message, 400);
  }
}

export async function selectGitHubRepository(req: ProjectRequest, res: Response): Promise<void> {
  try {
    const { owner, name, fullName, defaultBranch } = req.body;
    if (!owner || !name || !fullName) {
      sendError(res, 'VALIDATION_ERROR', 'Repository owner, name, and fullName are required.', 400);
      return;
    }

    const project = req.project!;
    project.githubRepository = {
      owner,
      name,
      fullName,
      defaultBranch: defaultBranch || 'main',
    };
    await project.save();
    sendSuccess(res, project);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}
