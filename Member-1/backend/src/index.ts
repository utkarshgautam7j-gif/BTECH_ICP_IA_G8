import path from 'path';
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { ApiResponse } from '@autodev/shared';
import { createTaskRoutes } from '@autodev/member-2';
import { createRunRoutes } from '@autodev/member-4';
import { connectDatabase } from './config/db';
import authRoutes from './routes/authRoutes';
import projectRoutes from './routes/projectRoutes';
import { getJwtSecret, requireAuth } from './middleware/auth';
import { requireProjectMember } from './middleware/projectAccess';
import { errorHandler } from './middleware/errorHandler';
import { getDecryptedGitHubToken } from './services/githubConnectionService';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/autodev';

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
});

app.get('/api/health', (_req: Request, res: Response<ApiResponse<{ status: string }>>) => {
  res.json({
    success: true,
    data: { status: 'ok' },
  });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects/:projectId/tasks', createTaskRoutes(requireAuth, requireProjectMember));
app.use(
  '/api/projects/:projectId/runs',
  createRunRoutes(requireAuth, requireProjectMember, getDecryptedGitHubToken)
);

app.use(errorHandler);

async function startServer() {
  try {
    getJwtSecret();
    await connectDatabase(MONGODB_URI);
  } catch (err) {
    console.error('[backend] Startup failed:', (err as Error).message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`[backend] Server running on http://localhost:${PORT}`);
  });
}

startServer();
