import { Task } from '../../models/task.model';
import { Types } from 'mongoose';

export class AnalyticsRepository {
  // Tasks completed per team member — powers the dashboard chart
  async getCompletionByMember(projectId: string, from: Date, to: Date) {
    return Task.aggregate([
      // Stage 1: filter to this project + date range + completed tasks
      { $match: {
        projectId: new Types.ObjectId(projectId),
        status:    'done',
        updatedAt: { $gte: from, $lte: to },
      }},
      // Stage 2: join with users collection to get names
      { $lookup: {
        from:         'users',
        localField:   'assigneeId',
        foreignField: '_id',
        as:           'assignee',
        pipeline: [{ $project: { name: 1, avatarUrl: 1 } }], // only fetch needed fields
      }},
      { $unwind: { path: '$assignee', preserveNullAndEmptyArrays: false } },
      // Stage 3: group by assignee, count tasks and compute average resolution time
      { $group: {
        _id:             '$assigneeId',
        memberName:      { $first: '$assignee.name' },
        avatarUrl:       { $first: '$assignee.avatarUrl' },
        tasksCompleted:  { $sum: 1 },
        avgResolutionMs: { $avg: { $subtract: ['$updatedAt', '$createdAt'] } },
      }},
      // Stage 4: shape the output and sort
      { $project: {
        _id:             0,
        memberId:        '$_id',
        memberName:      1,
        avatarUrl:       1,
        tasksCompleted:  1,
        avgResolutionDays: { $divide: ['$avgResolutionMs', 86400000] },
      }},
      { $sort: { tasksCompleted: -1 } },
    ]);
  }

  // $facet: run multiple aggregations in one round-trip
  async getProjectSummary(projectId: string) {
    const [result] = await Task.aggregate([
      { $match: { projectId: new Types.ObjectId(projectId) } },
      { $facet: {
        byStatus:   [{ $group: { _id: '$status',   count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        overdue:    [
          { $match: { dueDate: { $lt: new Date() }, status: { $ne: 'done' } } },
          { $count: 'total' },
        ],
      }},
    ]);
    return result;
  }
}
