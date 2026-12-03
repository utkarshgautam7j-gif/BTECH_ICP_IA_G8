import { Request, Response } from 'express';
import { TaskStatus } from '@autodev/shared';
import { TaskModel } from '../models/Task';
import { generateTaskPlan } from '../services/aiAgentService';

export interface ProjectRequest extends Request {
  user?: { id: string };
  project?: { _id: unknown };
}

function sendSuccess<T>(res: Response, data: T, statusCode = 200) {
  return res.status(statusCode).json({ success: true, data });
}

function sendError(res: Response, code: string, message: string, statusCode = 400) {
  return res.status(statusCode).json({ success: false, error: { code, message } });
}

export async function createTask(req: ProjectRequest, res: Response): Promise<void> {
  try {
    const { title, description, assignedTo } = req.body;
    if (!title) {
      sendError(res, 'VALIDATION_ERROR', 'Task title is required.', 400);
      return;
    }

    const task = await TaskModel.create({
      projectId: req.project!._id,
      title,
      description: description || '',
      status: TaskStatus.Pending,
      createdBy: req.user!.id,
      assignedTo: assignedTo || null,
    });

    sendSuccess(res, task, 201);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function listTasks(req: ProjectRequest, res: Response): Promise<void> {
  try {
    const tasks = await TaskModel.find({ projectId: req.project!._id }).sort({ createdAt: -1 });
    sendSuccess(res, tasks);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function updateTask(req: ProjectRequest, res: Response): Promise<void> {
  try {
    const { taskId } = req.params;
    const { title, description, status, assignedTo } = req.body;

    const task = await TaskModel.findOne({ _id: taskId, projectId: req.project!._id });
    if (!task) {
      sendError(res, 'NOT_FOUND', 'Task not found.', 404);
      return;
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined && Object.values(TaskStatus).includes(status)) {
      task.status = status;
    }
    if (assignedTo !== undefined) task.assignedTo = assignedTo;

    await task.save();
    sendSuccess(res, task);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function processTaskWithAI(req: ProjectRequest, res: Response): Promise<void> {
  try {
    const { taskId } = req.params;
    const task = await TaskModel.findOne({ _id: taskId, projectId: req.project!._id });
    if (!task) {
      sendError(res, 'NOT_FOUND', 'Task not found.', 404);
      return;
    }

    task.status = TaskStatus.InProgress;
    await task.save();

    const plan = await generateTaskPlan(task);
    sendSuccess(res, { task, plan });
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}
