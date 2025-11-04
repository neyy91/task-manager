/**
 * Ошибки доменной логики для Task агрегата
 */

export class TaskNotFoundError extends Error {
  constructor(taskId: string) {
    super(`Task with id ${taskId} not found`);
    this.name = 'TaskNotFoundError';
  }
}

export class TaskValidationError extends Error {
  constructor(message: string) {
    super(`Validation error: ${message}`);
    this.name = 'TaskValidationError';
  }
}

export class InvalidTaskStatusError extends Error {
  constructor(status: string) {
    super(`Invalid task status: ${status}`);
    this.name = 'InvalidTaskStatusError';
  }
}

export class TaskDueDateError extends Error {
  constructor(message: string) {
    super(`Due date error: ${message}`);
    this.name = 'TaskDueDateError';
  }
}