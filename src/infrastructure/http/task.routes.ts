import { Elysia, t } from 'elysia';
import { DrizzleTaskRepository } from '../../infrastructure/repositories/DrizzleTaskRepository';
import { RedisProducer } from '../../infrastructure/queue/producer';
import { 
  TaskService, 
} from '../../application/services/TaskService';
import { CreateTaskRequest, UpdateTaskRequest } from '../../application/dto/TaskDTO';
import { TaskValidationError, TaskNotFoundError } from '../../domain/errors/TaskErrors';

// Типы для валидации
const TaskStatus = t.Union([t.Literal('pending'), t.Literal('completed')]);

const CreateTaskSchema = t.Object({
  title: t.String({ minLength: 1 }),
  description: t.Optional(t.String()),
  dueDate: t.Optional(t.String()),
});

const UpdateTaskSchema = t.Object({
  title: t.Optional(t.String({ minLength: 1 })),
  description: t.Optional(t.String()),
  dueDate: t.Optional(t.Union([t.String(), t.Null()])),
  status: t.Optional(TaskStatus),
});

export const buildTaskRoutes = () => {
  const taskRepository = new DrizzleTaskRepository();
  const notificationProducer = new RedisProducer();
  const taskService = new TaskService(taskRepository, notificationProducer);

  return (app: Elysia) =>
    app
      // Создание задачи
      .post('/tasks', 
        async ({ body, set }) => {
          try {
            const task = await taskService.createTask(body as CreateTaskRequest);
            set.status = 201;
            return task;
          } catch (error) {
            if (error instanceof TaskValidationError) {
              set.status = 400;
              return { error: error.message };
            }
            set.status = 500;
            return { error: 'Internal server error' };
          }
        },
        {
          body: CreateTaskSchema,
          detail: {
            tags: ['Tasks'],
            summary: 'Create a new task',
            description: 'Creates a new task with the provided data'
          }
        }
      )
      
      // Получение списка задач
      .get('/tasks', 
        async ({ query, set }) => {
          try {
            const status = query.status as 'pending' | 'completed' | undefined;
            const tasks = await taskService.listTasks(status);
            return tasks;
          } catch (error) {
            set.status = 500;
            return { error: 'Failed to fetch tasks' };
          }
        },
        {
          query: t.Object({
            status: t.Optional(TaskStatus),
          }),
          detail: {
            tags: ['Tasks'],
            summary: 'Get all tasks',
            description: 'Retrieves a list of tasks with optional status filtering'
          }
        }
      )
      
      // Получение задачи по ID
      .get('/tasks/:id', 
        async ({ params, set }) => {
          try {
            const task = await taskService.getTaskById(params.id);
            return task;
          } catch (error) {
            if (error instanceof TaskNotFoundError) {
              set.status = 404;
              return { error: error.message };
            }
            set.status = 500;
            return { error: 'Failed to fetch task' };
          }
        },
        {
          params: t.Object({
            id: t.String({ format: 'uuid' }),
          }),
          detail: {
            tags: ['Tasks'],
            summary: 'Get task by ID',
            description: 'Retrieves a specific task by its UUID'
          }
        }
      )
      
      // Обновление задачи
      .put('/tasks/:id', 
        async ({ params, body, set }) => {
          try {
            const task = await taskService.updateTask(
              params.id, 
              body as UpdateTaskRequest
            );
            return task;
          } catch (error) {
            if (error instanceof TaskNotFoundError) {
              set.status = 404;
              return { error: error.message };
            }
            if (error instanceof TaskValidationError) {
              set.status = 400;
              return { error: error.message };
            }
            set.status = 500;
            return { error: 'Failed to update task' };
          }
        },
        {
          params: t.Object({
            id: t.String({ format: 'uuid' }),
          }),
          body: UpdateTaskSchema,
          detail: {
            tags: ['Tasks'],
            summary: 'Update task',
            description: 'Updates an existing task with the provided data'
          }
        }
      )
      
      // Удаление задачи
      .delete('/tasks/:id', 
        async ({ params, set }) => {
          try {
            await taskService.deleteTask(params.id);
            set.status = 204;
            return;
          } catch (error) {
            if (error instanceof TaskNotFoundError) {
              set.status = 404;
              return { error: error.message };
            }
            set.status = 500;
            return { error: 'Failed to delete task' };
          }
        },
        {
          params: t.Object({
            id: t.String({ format: 'uuid' }),
          }),
          detail: {
            tags: ['Tasks'],
            summary: 'Delete task',
            description: 'Deletes a specific task by its UUID'
          }
        }
      );
};