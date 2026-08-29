import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  email:        string;
  passwordHash: string;
  name:         string;
  role:         'admin' | 'manager' | 'member' | 'viewer';
  avatarUrl?:   string;
  createdAt:    Date;
  updatedAt:    Date;
}

const UserSchema = new Schema<IUser>({
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false }, // never returned by default
  name:         { type: String, required: true, trim: true },
  role:         { type: String, enum: ['admin', 'manager', 'member', 'viewer'], default: 'member' },
  avatarUrl:    { type: String },
}, { timestamps: true });

// email is already unique-indexed via the schema field definition above
// no need for a separate .index() call

export const User = model<IUser>('User', UserSchema);
