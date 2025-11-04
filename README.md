# Необходимо разработать бэкенд-сервис для управления задачами. Сервис должен позволять пользователям создавать, просматривать, обновлять и удалять задачи. 

##### Запуск

# 1. Убедись что нет конфликтующих контейнеров
docker ps -a | grep task-manager

# 2. Если есть - удали их
docker rm -f $(docker ps -aq --filter "name=task-manager")

# 3. Полная пересборка
docker-compose down
docker-compose up -d --build

# 4. Проверь статус
docker-compose ps

# 5. Проверь логи
docker-compose logs app
docker-compose logs worker

# 6. Запуск миграций вручную, для докер контейнера
docker-compose exec postgres psql -U user -d postgres -c "CREATE DATABASE tasks;"

docker-compose exec postgres psql -U user -d tasks -c "CREATE TABLE IF NOT EXISTS tasks (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title TEXT NOT NULL, description TEXT, due_date TIMESTAMP WITH TIME ZONE, status TEXT NOT NULL DEFAULT 'pending', created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(), updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW());"

# 7. Проверка существования базы
docker-compose exec postgres psql -U user -d tasks -c "\dt"

# логи
docker-compose logs worker  
docker-compose logs app   

# дроп базы
docker-compose exec postgres psql -U user -d postgres -c "DROP DATABASE IF EXISTS tasks;"

# при дебаге - рестарт
docker-compose restart app

----------------------------------------------------------------------------

Примеры запросов (curl)

Создать:

curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy milk","description":"2L","dueDate":"2025-11-04T10:00:00Z"}'


Список:

curl http://localhost:3000/tasks
curl http://localhost:3000/tasks?status=completed


Получить:

curl http://localhost:3000/tasks/<id>


Обновить:

curl -X PUT http://localhost:3000/tasks/<id> -d '{"status":"completed"}' -H "Content-Type: application/json"


Удалить:

curl -X DELETE http://localhost:3000/tasks/<id>