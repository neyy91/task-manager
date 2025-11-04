import Redis from "redis";

export class RedisProducer {
    private client;

    constructor() {
        this.client = Redis.createClient({
            url: process.env.REDIS_URL || "redis://localhost:6379",
        });
        this.client.connect().catch((e) => {
            console.error("Redis connection failed:", e);
        });
    }

    async enqueue(queue: string, data: object) {
        try {
            await this.client.lPush(queue, JSON.stringify(data));
        } catch (err) {
            console.error("Failed to enqueue message:", err);
        }
    }
}
