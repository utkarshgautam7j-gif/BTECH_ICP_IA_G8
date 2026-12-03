import mongoose, { Schema, Document } from 'mongoose';
import { GitHubRepositoryRef, ProjectMember, ProjectSchedule, Role } from '@autodev/shared';

export interface ProjectDocument extends Document {
  name: string;
  description: string;
  ownerId: mongoose.Types.ObjectId;
  members: ProjectMember[];
  githubRepository?: GitHubRepositoryRef | null;
  encryptedGithubToken?: string | null;
  isPaused: boolean;
  schedule: ProjectSchedule;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectMemberSchema = new Schema<ProjectMember>(
  {
    userId: { type: String, required: true },
    role: { type: String, enum: Object.values(Role), required: true },
  },
  { _id: false }
);

const GitHubRepositorySchema = new Schema<GitHubRepositoryRef>(
  {
    owner: { type: String, required: true },
    name: { type: String, required: true },
    fullName: { type: String, required: true },
    defaultBranch: { type: String, default: 'main' },
  },
  { _id: false }
);

const ProjectScheduleSchema = new Schema<ProjectSchedule>(
  {
    enabled: { type: Boolean, default: false },
    cronExpression: { type: String, default: '0 9 * * *' },
    timezone: { type: String, default: 'UTC' },
  },
  { _id: false }
);

const ProjectSchema = new Schema<ProjectDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: { type: [ProjectMemberSchema], default: [] },
    githubRepository: { type: GitHubRepositorySchema, default: null },
    encryptedGithubToken: { type: String, default: null, select: false },
    isPaused: { type: Boolean, default: false },
    schedule: {
      type: ProjectScheduleSchema,
      default: () => ({ enabled: false, cronExpression: '0 9 * * *', timezone: 'UTC' }),
    },
  },
  { timestamps: true }
);

export const ProjectModel = mongoose.model<ProjectDocument>('Project', ProjectSchema);
