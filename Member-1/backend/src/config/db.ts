import mongoose from 'mongoose';

export async function connectDatabase(uri: string): Promise<void> {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }
  await mongoose.connect(uri);
  console.log('[backend] Connected to MongoDB');
}
