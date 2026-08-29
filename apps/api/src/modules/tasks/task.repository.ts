import { Task, ITask } from '../../models/task.model';
import { FilterQuery, Types } from 'mongoose';

export interface TaskFilter {
  projectId:   string;
  status?:     ITask['status'];
  assigneeId?: string;
  priority?:   ITask['priority'];
  cursor?:     string;
  limit?:      number;
}

export class TaskRepository {
  async findByProject(filter: TaskFilter) {
    const { projectId, status, assigneeId, priority, cursor, limit = 50 } = filter;
    const query: FilterQuery<ITask> = { projectId: new Types.ObjectId(projectId) };

    if (status)     query.status     = status;
    if (assigneeId) query.assigneeId = new Types.ObjectId(assigneeId);
    if (priority)   query.priority   = priority;
    // Keyset pagination — O(log n) vs skip()'s O(n)
    if (cursor)     query._id        = { $gt: new Types.ObjectId(cursor) };

    return Task
      .find(query)
      .populate('assigneeId', 'name avatarUrl') // only fetch needed fields
      .lean()         // returns plain JS objects, ~3x faster for reads
      .limit(limit)
      .sort({ _id: 1 });
  }

  async findById(id: string) {
    return Task.findById(id)
      .populate('assigneeId reporterId', 'name avatarUrl email')
      .lean();
  }

  async search(projectId: string, q: string) {
    return Task
      .find({ projectId: new Types.ObjectId(projectId), $text: { $search: q } })
      .lean()
      .limit(20);
  }

  async create(data: Partial<ITask>) {
    return Task.create(data);
  }

  async update(id: string, data: Partial<ITask>) {
    return Task.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).lean();
  }

  async delete(id: string) {
    return Task.findByIdAndDelete(id);
  }

  async addAttachment(taskId: string, attachment: any) {
    return Task.findByIdAndUpdate(
      taskId,
      { $push: { attachments: attachment } },
      { new: true, runValidators: true },
    ).lean();
  }
}
