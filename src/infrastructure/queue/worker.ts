import Redis from "redis";
import fs from "fs/promises";

export async function queueWorker() {
    const client = Redis.createClient({
        url: process.env.REDIS_URL || "redis://localhost:6379",
    });

    await client.connect();
    console.log("Worker connected to Redis, waiting for messages...");

    (async function listen() {
        while (true) {
            try {
                const res = await client.brPop("notifications", 0);
                if (!res) continue;

                const payload = JSON.parse(res.element);

                // лог вместо email
                const log = `${new Date().toISOString()} - Notification: ${JSON.stringify(payload)}\n`;
                await fs.appendFile("./notifications.log", log);

                console.log("Notification handled:", payload);
            } catch (err) {
                console.error("Worker error:", err);
                await new Promise((r) => setTimeout(r, 1000));
            }
        }
    })();
}
