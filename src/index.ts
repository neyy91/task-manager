import { startServer } from "./infrastructure/http/server";
import { queueWorker } from "./infrastructure/queue/worker";

async function bootstrap() {
    console.log("Starting Task Manager service...");

    // Запуск HTTP API
    await startServer();

    // Запуск воркера очереди (асинхронные уведомления)
    queueWorker();
}

bootstrap();
