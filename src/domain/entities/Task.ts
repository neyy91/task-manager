import { InvalidTaskStatusError, TaskDueDateError } from "../errors/TaskErrors";

export type TaskStatus = "pending" | "completed";

export class Task {
  constructor(
    public readonly id: string,
    public title: string,
    public description?: string,
    public dueDate?: Date,
    public status: TaskStatus = "pending",
    public readonly createdAt: Date = new Date(),
    public updatedAt: Date = new Date()
  ) {}


  updateDueDate(newDueDate: Date): void {
    if (newDueDate < this.createdAt) {
      throw new TaskDueDateError('Due date cannot be before creation date');
    }
    
    if (newDueDate < new Date()) {
      throw new TaskDueDateError('Due date cannot be in the past');
    }
    
    this.dueDate = newDueDate;
    this.updatedAt = new Date();
  }

  update(fields: {
    title?: string;
    description?: string;
    dueDate?: Date;
    status?: TaskStatus;
  }) {
    if (fields.title !== undefined) this.title = fields.title;
    if (fields.description !== undefined) this.description = fields.description;
    if (fields.dueDate !== undefined) this.dueDate = fields.dueDate;
    if (fields.status !== undefined) this.status = fields.status;
    this.updatedAt = new Date();
  }
}
