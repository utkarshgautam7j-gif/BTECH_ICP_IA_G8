import mongoose, { Schema, Document } from 'mongoose';
import { TaskPriority, TaskStatus } from '@autodev/shared';

export interface TaskDocument extends Document {
  projectId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dependencies: string[];
  acceptanceCriteria: string[];
  fileHints: string[];
  attempts: number;
  prStatus: 'none' | 'open' | 'merged' | 'closed';
  prUrl?: string | null;
  createdBy: mongoose.Types.ObjectId;
  assignedTo?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<TaskDocument>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: { type: String, enum: Object.values(TaskStatus), default: TaskStatus.Pending },
    priority: { type: String, enum: Object.values(TaskPriority), default: TaskPriority.Medium },
    dependencies: { type: [String], default: [] },
    acceptanceCriteria: { type: [String], default: [] },
    fileHints: { type: [String], default: [] },
    attempts: { type: Number, default: 0 },
    prStatus: { type: String, enum: ['none', 'open', 'merged', 'closed'], default: 'none' },
    prUrl: { type: String, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export const TaskModel = mongoose.model<TaskDocument>('Task', TaskSchema);
