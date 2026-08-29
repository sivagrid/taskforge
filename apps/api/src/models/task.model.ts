import { Schema, model, Document, Types } from 'mongoose';

export interface IAttachment {
  filename:    string;
  s3Key:       string;
  contentType?: string;
  sizeBytes?:  number;
  uploadedBy?: Types.ObjectId;
  uploadedAt:  Date;
}

// Embedded sub-schema — bounded, always shown with the task
const AttachmentSchema = new Schema<IAttachment>({
  filename:    { type: String, required: true },
  s3Key:       { type: String, required: true },
  contentType: String,
  sizeBytes:   Number,
  uploadedBy:  { type: Schema.Types.ObjectId, ref: 'User' },
  uploadedAt:  { type: Date, default: Date.now },
}, { _id: false }); // no separate identity needed

export interface ITask extends Document {
  title:        string;
  description?: string;
  projectId:    Types.ObjectId;
  assigneeId?:  Types.ObjectId;
  reporterId:   Types.ObjectId;
  status:       'todo' | 'in_progress' | 'review' | 'done';
  priority:     'low' | 'medium' | 'high' | 'critical';
  tags:         string[];
  dueDate?:     Date;
  attachments:  IAttachment[];
  createdAt:    Date;
  updatedAt:    Date;
}

const TaskSchema = new Schema<ITask>({
  title:       { type: String, required: true, trim: true, maxlength: 500 },
  description: { type: String, maxlength: 10000 },
  projectId:   { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  assigneeId:  { type: Schema.Types.ObjectId, ref: 'User' },
  reporterId:  { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status:   { type: String, enum: ['todo', 'in_progress', 'review', 'done'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  tags:        [{ type: String }],
  dueDate:     Date,
  attachments: { type: [AttachmentSchema] as any, default: [] },
}, { timestamps: true });

// Compound indexes — mirrors the most common query patterns
TaskSchema.index({ projectId: 1, status: 1 });
TaskSchema.index(
  { assigneeId: 1, dueDate: 1 },
  { partialFilterExpression: { status: { $ne: 'done' } } }, // only index open tasks
);
TaskSchema.index({ title: 'text', description: 'text' });

export const Task = model<ITask>('Task', TaskSchema);
