import mongoose, { Schema, Document } from 'mongoose';

export interface RunLogDocument extends Document {
  runId: mongoose.Types.ObjectId;
  level: 'info' | 'warn' | 'error';
  message: string;
  redacted: boolean;
  timestamp: Date;
}

const RunLogSchema = new Schema<RunLogDocument>({
  runId: { type: Schema.Types.ObjectId, ref: 'Run', required: true, index: true },
  level: { type: String, enum: ['info', 'warn', 'error'], default: 'info' },
  message: { type: String, required: true },
  redacted: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
});

export const RunLogModel = mongoose.model<RunLogDocument>('RunLog', RunLogSchema);
