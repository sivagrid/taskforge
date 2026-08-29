import { Project, IProject } from '../../models/project.model';
import { Types } from 'mongoose';

export class ProjectRepository {
  async findByUser(userId: string) {
    return Project.find({
      $or: [
        { ownerId: new Types.ObjectId(userId) },
        { 'members.userId': new Types.ObjectId(userId) },
      ],
    })
      .populate('ownerId', 'name email avatarUrl')
      .lean();
  }

  async findById(id: string) {
    return Project.findById(id)
      .populate('ownerId', 'name email avatarUrl')
      .populate('members.userId', 'name email avatarUrl')
      .lean();
  }

  async create(data: Partial<IProject>) {
    return Project.create(data);
  }

  async update(id: string, data: Partial<IProject>) {
    return Project.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
  }

  async addMember(projectId: string, userId: string, role: string) {
    return Project.findByIdAndUpdate(
      projectId,
      { $addToSet: { members: { userId: new Types.ObjectId(userId), role } } },
      { new: true },
    ).lean();
  }

  async removeMember(projectId: string, userId: string) {
    return Project.findByIdAndUpdate(
      projectId,
      { $pull: { members: { userId: new Types.ObjectId(userId) } } },
      { new: true },
    ).lean();
  }
}
