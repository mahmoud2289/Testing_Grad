// import { Queue } from 'bullmq';
// import dotenv from 'dotenv';

// dotenv.config();

// // Shared Redis Connection Options
// export const redisConnection = {
//     host: process.env.REDIS_HOST,
//     port: parseInt(process.env.REDIS_PORT),
//     password: process.env.REDIS_PASSWORD
// };

// // Export the Queue instance (Used by Controller/Service to ADD jobs)
// export const questionsQueue = new Queue('questionGeneration', { connection: redisConnection });
// export const openendedGradingQueue = new Queue('openGrading', { connection: redisConnection })
// export const resumeParsingQueue = new Queue('resumeParsing', { connection: redisConnection })
// export const videoProcessingQueue = new Queue('videoProcessing', { connection: redisConnection })

// // This is the TTS Queue ;)
// export const generateAudio = new Queue('generateAudio', { connection: redisConnection })

// // this is used to upload the audio files in the interview evaluation process
// export const audioQueue = new Queue('uploadAudio', { connection: redisConnection })

// // Used in quiz evaluation and interview evaluation to upload the video
// export const videoQueue = new Queue('uploadVideo', { connection: redisConnection })


// export const sttQueue = new Queue('transcribeAudio',{ connection: redisConnection })

import { Queue } from 'bullmq';
import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

// Shared Redis Connection Options
export const redisConnection = {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD,
    maxRetriesPerRequest: null, // Required for BullMQ
    enableReadyCheck: false,
};

// Create a shared Redis connection for all queues
// This significantly reduces the number of connections
const sharedConnection = new Redis({
    ...redisConnection,
    lazyConnect: true,
});

// Handle connection errors
sharedConnection.on('error', (err) => {
    console.error('Redis connection error:', err.message);
});

sharedConnection.on('connect', () => {
    console.log('✅ Redis connected successfully');
});

// Queue options with shared connection
const queueOptions = { 
    connection: sharedConnection,
};

// Export the Queue instance (Used by Controller/Service to ADD jobs)
export const questionsQueue = new Queue('questionGeneration', queueOptions);
export const openendedGradingQueue = new Queue('openGrading', queueOptions);
export const resumeParsingQueue = new Queue('resumeParsing', queueOptions);
export const videoProcessingQueue = new Queue('videoProcessing', queueOptions);

// This is the TTS Queue ;)
export const generateAudio = new Queue('generateAudio', queueOptions);

// this is used to upload the audio files in the interview evaluation process
export const audioQueue = new Queue('uploadAudio', queueOptions);

// Used in quiz evaluation and interview evaluation to upload the video
export const videoQueue = new Queue('uploadVideo', queueOptions);

export const sttQueue = new Queue('transcribeAudio', queueOptions);

// Graceful shutdown - close Redis connection
export async function closeRedisConnections() {
    console.log('Closing Redis connections...');
    await sharedConnection.quit();
    console.log('Redis connections closed');
}