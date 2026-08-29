import { Schema, model, Document, Types } from 'mongoose';

export interface IProject extends Document {
  name:        string;
  description?: string;
  ownerId:     Types.ObjectId;
  members:     Array<{ userId: Types.ObjectId; role: 'manager' | 'member' | 'viewer' }>;
  status:      'active' | 'archived';
  createdAt:   Date;
  updatedAt:   Date;
}

const ProjectSchema = new Schema<IProject>({
  name:        { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, maxlength: 5000 },
  ownerId:     { type: Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role:   { type: String, enum: ['manager', 'member', 'viewer'], default: 'member' },
    _id:    false,
  }],
  status: { type: String, enum: ['active', 'archived'], default: 'active' },
}, { timestamps: true });

ProjectSchema.index({ ownerId: 1 });
ProjectSchema.index({ 'members.userId': 1 });

export const Project = model<IProject>('Project', ProjectSchema);
