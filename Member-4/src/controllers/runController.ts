import { Request, Response } from 'express';
import { RunStatus } from '@autodev/shared';
import { TaskModel } from '@autodev/member-2';
import { executeAndTest, RunModel } from '@autodev/member-3';
import { runGitHubAutomationWorkflow } from '../services/githubAutomationService';

export interface RunProjectRequest extends Request {
  user?: { id: string };
  project?: {
    _id: { toString(): string };
    isPaused?: boolean;
    githubRepository?: { fullName?: string; defaultBranch?: string } | null;
  };
}

function sendSuccess<T>(res: Response, data: T, statusCode = 200) {
  return res.status(statusCode).json({ success: true, data });
}

function sendError(res: Response, code: string, message: string, statusCode = 400) {
  return res.status(statusCode).json({ success: false, error: { code, message } });
}

export async function triggerRun(
  req: RunProjectRequest,
  res: Response,
  getToken?: (projectId: string) => Promise<string | null>
): Promise<void> {
  try {
    const { taskId } = req.body;
    if (!taskId) {
      sendError(res, 'VALIDATION_ERROR', 'taskId is required.', 400);
      return;
    }

    const project = req.project!;
    const task = await TaskModel.findOne({ _id: taskId, projectId: project._id });
    if (!task) {
      sendError(res, 'NOT_FOUND', 'Task not found in this project.', 404);
      return;
    }

    const run = await RunModel.create({
      taskId: task._id,
      projectId: project._id,
      status: RunStatus.Running,
      startedAt: new Date(),
      logs: [`[run] Started run for task "${task.title}"`],
    });

    const execResult = await executeAndTest(task.title);
    run.logs.push(...execResult.logs.map((l) => l.message));

    if (!execResult.executed) {
      run.status = execResult.status;
      run.completedAt = new Date();
      run.result = { errorMessage: execResult.errorMessage };
      await run.save();
      sendSuccess(res, run, 201);
      return;
    }

    const repoName = project.githubRepository?.fullName || 'unconfigured/repo';
    const defaultBranch = project.githubRepository?.defaultBranch || 'main';
    const branchName = `autodev/task-${task._id.toString().slice(-6)}`;
    const token = getToken ? await getToken(project._id.toString()) : null;

    const autoResult = await runGitHubAutomationWorkflow(
      project._id.toString(),
      repoName,
      branchName,
      `AutoDev: ${task.title}`,
      token,
      project.isPaused,
      defaultBranch
    );

    run.status = autoResult.errorMessage ? RunStatus.Failed : RunStatus.Succeeded;
    run.completedAt = new Date();
    run.result = autoResult;
    await run.save();

    sendSuccess(res, run, 201);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function listRuns(req: RunProjectRequest, res: Response): Promise<void> {
  try {
    const runs = await RunModel.find({ projectId: req.project!._id }).sort({ createdAt: -1 });
    sendSuccess(res, runs);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function getRunById(req: RunProjectRequest, res: Response): Promise<void> {
  try {
    const run = await RunModel.findOne({
      _id: req.params.runId,
      projectId: req.project!._id,
    });
    if (!run) {
      sendError(res, 'NOT_FOUND', 'Run not found.', 404);
      return;
    }
    sendSuccess(res, run);
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}
