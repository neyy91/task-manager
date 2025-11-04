import { Elysia } from "elysia";
import { buildTaskRoutes } from "./task.routes";

export async function startServer() {
    const app = new Elysia()
        .use(buildTaskRoutes())
        .listen(3000);

    console.log(`API running at http://localhost:3000`);
}
