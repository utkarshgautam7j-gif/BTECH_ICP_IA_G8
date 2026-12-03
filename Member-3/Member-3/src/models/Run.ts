import mongoose, { Schema, Document } from 'mongoose';
import { RunResult, RunStatus } from '@autodev/shared';

export interface RunDocument extends Document {
  taskId: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  status: RunStatus;
  attempt: number;
  startedAt?: Date | null;
  completedAt?: Date | null;
  logs: string[];
  result?: RunResult | null;
}

const RunResultSchema = new Schema<RunResult>(
  {
    branchName: { type: String },
    commitSha: { type: String },
    pullRequestUrl: { type: String },
    summary: { type: String },
    errorMessage: { type: String },
  },
  { _id: false }
);

const RunSchema = new Schema<RunDocument>(
  {
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    status: { type: String, enum: Object.values(RunStatus), default: RunStatus.Queued },
    attempt: { type: Number, default: 1 },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    logs: { type: [String], default: [] },
    result: { type: RunResultSchema, default: null },
  },
  { timestamps: true }
);

export const RunModel = mongoose.model<RunDocument>('Run', RunSchema);
