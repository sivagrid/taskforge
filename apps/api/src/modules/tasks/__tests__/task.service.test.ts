import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { TaskService } from '../task.service';
import { TaskRepository } from '../task.repository';
import { ForbiddenError } from '../../../shared/errors';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

afterEach(async () => {
  await mongoose.connection.dropDatabase();
});

describe('TaskService', () => {
  let service: TaskService;

  beforeEach(() => {
    service = new TaskService(new TaskRepository());
  });

  it('creates a task with reporterId', async () => {
    const reporterId = new mongoose.Types.ObjectId().toString();
    const projectId  = new mongoose.Types.ObjectId().toString();
    const task = await service.createTask(
      { title: 'Test task', projectId, priority: 'medium', tags: [] },
      reporterId,
    );
    expect(task.title).toBe('Test task');
    expect(task.reporterId.toString()).toBe(reporterId);
  });

  it('throws ForbiddenError when non-owner member tries to update', async () => {
    const ownerId   = new mongoose.Types.ObjectId().toString();
    const projectId = new mongoose.Types.ObjectId().toString();
    const otherId   = new mongoose.Types.ObjectId().toString();

    const task = await service.createTask(
      { title: 'My task', projectId, priority: 'medium', tags: [] },
      ownerId,
    );
    await expect(
      service.updateTask(
        (task as any)._id.toString(),
        { title: 'Changed' },
        otherId,
        'member',
      ),
    ).rejects.toThrow(ForbiddenError);
  });

  it('returns task by id', async () => {
    const reporterId = new mongoose.Types.ObjectId().toString();
    const projectId  = new mongoose.Types.ObjectId().toString();
    const created = await service.createTask(
      { title: 'Find me', projectId, priority: 'high', tags: ['bug'] },
      reporterId,
    );
    const found = await service.getTaskById((created as any)._id.toString());
    expect((found as any).title).toBe('Find me');
  });
});
