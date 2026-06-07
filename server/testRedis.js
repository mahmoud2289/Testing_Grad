import dotenv from 'dotenv'

dotenv.config()
import IORedis from 'ioredis';

const connection = new IORedis({
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    password: process.env.REDIS_PASSWORD
});

connection.on('connect', () => {
    console.log("✅ CONNECTED to Redis Cloud successfully!");
    connection.quit();
});

connection.on('error', (err) => {
    console.error("❌ Connection Failed:", err.message);
    connection.quit();
});