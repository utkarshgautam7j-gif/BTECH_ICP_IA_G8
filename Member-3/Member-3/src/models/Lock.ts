import mongoose, { Schema, Document } from 'mongoose';

export interface LockDocument extends Document {
  resourceKey: string;
  ownerId: string;
  expiresAt: Date;
}

const LockSchema = new Schema<LockDocument>({
  resourceKey: { type: String, required: true, unique: true },
  ownerId: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export const LockModel = mongoose.model<LockDocument>('Lock', LockSchema);
