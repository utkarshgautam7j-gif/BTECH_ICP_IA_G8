import mongoose, { Document } from 'mongoose';
export interface LockDocument extends Document {
    resourceKey: string;
    ownerId: string;
    expiresAt: Date;
}
export declare const LockModel: mongoose.Model<LockDocument, {}, {}, {}, mongoose.Document<unknown, {}, LockDocument, {}, {}> & LockDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
