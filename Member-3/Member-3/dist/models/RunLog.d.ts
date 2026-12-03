import mongoose, { Document } from 'mongoose';
export interface RunLogDocument extends Document {
    runId: mongoose.Types.ObjectId;
    level: 'info' | 'warn' | 'error';
    message: string;
    redacted: boolean;
    timestamp: Date;
}
export declare const RunLogModel: mongoose.Model<RunLogDocument, {}, {}, {}, mongoose.Document<unknown, {}, RunLogDocument, {}, {}> & RunLogDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
