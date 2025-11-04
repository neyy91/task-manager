FROM oven/bun:latest

WORKDIR /app

# Копируем только package.json сначала
COPY package.json ./

# Устанавливаем зависимости (bun.lockb создастся автоматически если его нет)
RUN bun install

# Копируем исходный код
COPY . .

# Создаем директорию для логов
RUN mkdir -p logs

EXPOSE 3000

CMD ["bun", "run", "dev"]