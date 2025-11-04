import { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import { Task, TaskStatus } from '../../domain/entities/Task';
import { DueDate } from '../../domain/value-objects/DueDate';
import { v4 as uuidv4 } from 'uuid';
import { RedisProducer } from '../../infrastructure/queue/producer';
import { createTaskSchema, updateTaskSchema } from '../validators/taskValidator';
import { ZodError } from 'zod';
import { TaskResponse, CreateTaskRequest, UpdateTaskRequest } from '../dto/TaskDTO';
import { TaskValidationError, TaskNotFoundError } from '../../domain/errors/TaskErrors';

export class TaskService {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly notificationProducer: RedisProducer
  ) {}

 
  private toTaskResponse(task: Task): TaskResponse {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      dueDate: task.dueDate?.toISOString(),
      status: task.status,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }


  async createTask(createRequest: CreateTaskRequest): Promise<TaskResponse> {
    try {
      const validatedData = createTaskSchema.parse(createRequest);
      const taskId = uuidv4();
      
      const dueDate = validatedData.dueDate ? new Date(validatedData.dueDate) : undefined;
      
      const task = new Task(
        taskId,
        validatedData.title,
        validatedData.description,
        dueDate
      );

      const createdTask = await this.taskRepository.create(task);
      
      await this.handleDueDateNotification(createdTask);
      
      return this.toTaskResponse(createdTask);
      
    } catch (error) {
      if (error instanceof ZodError) {
        throw new TaskValidationError(error.errors.map(e => e.message).join(', '));
      }
      throw error;
    }
  }

  
  async listTasks(status?: TaskStatus): Promise<TaskResponse[]> {
    const filter = status ? { status } : undefined;
    const tasks = await this.taskRepository.findAll(filter);
    
    return tasks.map(task => this.toTaskResponse(task));
  }

  async getTaskById(taskId: string): Promise<TaskResponse> {
    const task = await this.taskRepository.findById(taskId);
    
    if (!task) {
      throw new TaskNotFoundError(taskId);
    }
    
    return this.toTaskResponse(task);
  }

 
  async updateTask(taskId: string, updateRequest: UpdateTaskRequest): Promise<TaskResponse> {
    try {
      const validatedData = updateTaskSchema.parse(updateRequest);
      
      const existingTask = await this.taskRepository.findById(taskId);
      if (!existingTask) {
        throw new TaskNotFoundError(taskId);
      }

    if (validatedData.dueDate !== undefined) {
      const dueDate = this.parseDueDate(validatedData.dueDate, existingTask.dueDate);
      if (dueDate) {
        existingTask.updateDueDate(dueDate); 
      } else {
        existingTask.dueDate = undefined; 
      }
    }

    existingTask.update({
      title: validatedData.title,
      description: validatedData.description,
      status: validatedData.status,
    });

      const updatedTask = await this.taskRepository.update(existingTask);
      
      await this.handleDueDateNotification(updatedTask);
      
      return this.toTaskResponse(updatedTask);
      
    } catch (error) {
      if (error instanceof ZodError) {
        throw new TaskValidationError(error.errors.map(e => e.message).join(', '));
      }
      throw error;
    }
  }


  async deleteTask(taskId: string): Promise<void> {
    const existingTask = await this.taskRepository.findById(taskId);
    
    if (!existingTask) {
      throw new TaskNotFoundError(taskId);
    }
    
    await this.taskRepository.delete(taskId);
  }

 
  private async handleDueDateNotification(task: Task): Promise<void> {
    if (!task.dueDate) return;

    const dueDate = new DueDate(task.dueDate);
    
    if (dueDate.isWithinNextHours(24)) {
      await this.notificationProducer.enqueue('notifications', {
        taskId: task.id,
        type: 'due_soon',
        dueDate: task.dueDate.toISOString(),
      });
    }
  }

 
  private parseDueDate(
    newDueDate: string | null | undefined, 
    existingDueDate?: Date
  ): Date | undefined {
    if (newDueDate === null) return undefined;
    if (newDueDate) return new Date(newDueDate);
    return existingDueDate;
  }
}