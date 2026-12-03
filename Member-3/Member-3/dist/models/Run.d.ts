import mongoose, { Document } from 'mongoose';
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
export declare const RunModel: mongoose.Model<RunDocument, {}, {}, {}, mongoose.Document<unknown, {}, RunDocument, {}, {}> & RunDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
