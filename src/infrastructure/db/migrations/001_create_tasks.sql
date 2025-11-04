-- Миграция для создания таблицы tasks
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    due_date TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Индексы для улучшения производительности
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);

-- Комментарии к таблице и колонкам
COMMENT ON TABLE tasks IS 'Таблица для хранения задач';
COMMENT ON COLUMN tasks.id IS 'Уникальный идентификатор задачи (UUID)';
COMMENT ON COLUMN tasks.title IS 'Заголовок задачи';
COMMENT ON COLUMN tasks.description IS 'Описание задачи';
COMMENT ON COLUMN tasks.due_date IS 'Срок выполнения задачи';
COMMENT ON COLUMN tasks.status IS 'Статус задачи (pending/completed)';
COMMENT ON COLUMN tasks.created_at IS 'Дата создания задачи';
COMMENT ON COLUMN tasks.updated_at IS 'Дата последнего обновления задачи';