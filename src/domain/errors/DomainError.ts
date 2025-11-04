/**
 * Базовый класс для всех доменных ошибок
 */
export abstract class DomainError extends Error {
  abstract readonly name: string;
  
  constructor(message: string) {
    super(message);
    // Убедимся что имя правильно установлено в наследниках
    Object.setPrototypeOf(this, new.target.prototype);
  }
}