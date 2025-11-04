import { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import { Task } from '../../domain/entities/Task';
import { db } from '../db';
import { tasks } from '../db/schema';
import { eq, desc, SQL } from 'drizzle-orm';

export class DrizzleTaskRepository implements ITaskRepository {
  async create(task: Task): Promise<Task> {
    const [created] = await db.insert(tasks).values({
      id: task.id,
      title: task.title,
      description: task.description || null,
      due_date: task.dueDate || null,
      status: task.status,
      created_at: task.createdAt,
      updated_at: task.updatedAt
    }).returning();

    return this.mapToDomain(created);
  }

  async findById(id: string): Promise<Task | null> {
    const [result] = await db.select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (!result) return null;
    return this.mapToDomain(result);
  }

  async findAll(filter?: { status?: string }): Promise<Task[]> {
    let whereCondition: SQL | undefined;
    
    if (filter?.status) {
      whereCondition = eq(tasks.status, filter.status);
    }

    const results = await db.select()
      .from(tasks)
      .where(whereCondition)
      .orderBy(desc(tasks.created_at));
    
    return results.map(result => this.mapToDomain(result));
  }

  async update(task: Task): Promise<Task> {
    const [updated] = await db.update(tasks)
      .set({
        title: task.title,
        description: task.description || null,
        due_date: task.dueDate || null,
        status: task.status,
        updated_at: new Date()
      })
      .where(eq(tasks.id, task.id))
      .returning();

    return this.mapToDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  private mapToDomain(dbTask: typeof tasks.$inferSelect): Task {
    return new Task(
      dbTask.id,
      dbTask.title,
      dbTask.description || undefined,
      dbTask.due_date ? new Date(dbTask.due_date) : undefined,
      dbTask.status as 'pending' | 'completed',
      new Date(dbTask.created_at!),
      new Date(dbTask.updated_at!)
    );
  }
}