import { Schema, model, Document, Types } from 'mongoose';

export interface IComment extends Document {
  taskId:    Types.ObjectId;
  authorId:  Types.ObjectId;
  content:   string;
  mentions:  Types.ObjectId[];
  editedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>({
  taskId:   { type: Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
  authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content:  { type: String, required: true, maxlength: 10000 },
  mentions: [{ type: Schema.Types.ObjectId, ref: 'User' }], // for @mention notifications
  editedAt: Date,
}, { timestamps: true });

// Comments queried by task, paginated newest-first
CommentSchema.index({ taskId: 1, createdAt: -1 });

export const Comment = model<IComment>('Comment', CommentSchema);
