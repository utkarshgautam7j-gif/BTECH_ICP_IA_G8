import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Role } from '@autodev/shared';
import { UserModel } from '../models/User';
import { AuthenticatedRequest } from '../middleware/auth';
import { sendError, sendSuccess } from '../utils/apiResponse';

function signToken(userId: string, email: string, role: Role): string {
  const secret = process.env.JWT_SECRET || 'dev_jwt_secret';
  return jwt.sign({ id: userId, email, role }, secret, { expiresIn: '7d' });
}

export async function signup(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      sendError(res, 'VALIDATION_ERROR', 'Name, email, and password are required.', 400);
      return;
    }

    const existing = await UserModel.findOne({ email: email.toLowerCase() });
    if (existing) {
      sendError(res, 'CONFLICT', 'Email is already registered.', 409);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: Role.Owner,
    });

    const token = signToken(user._id.toString(), user.email, user.role);
    sendSuccess(
      res,
      {
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      201
    );
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      sendError(res, 'VALIDATION_ERROR', 'Email and password are required.', 400);
      return;
    }

    const user = await UserModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      sendError(res, 'UNAUTHORIZED', 'Invalid email or password.', 401);
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      sendError(res, 'UNAUTHORIZED', 'Invalid email or password.', 401);
      return;
    }

    const token = signToken(user._id.toString(), user.email, user.role);
    sendSuccess(res, {
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  // JWT is stateless; client discards the token on logout.
  sendSuccess(res, { message: 'Logged out successfully.' });
}

export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'UNAUTHORIZED', 'Not authenticated.', 401);
      return;
    }
    const user = await UserModel.findById(req.user.id).select('-passwordHash');
    if (!user) {
      sendError(res, 'NOT_FOUND', 'User not found.', 404);
      return;
    }
    sendSuccess(res, {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    sendError(res, 'INTERNAL_ERROR', (err as Error).message, 500);
  }
}
