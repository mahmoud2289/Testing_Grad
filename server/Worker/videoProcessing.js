import dotenv from 'dotenv';
import { Worker } from 'bullmq';
import { redisConnection } from '../Config/queue.js';
import * as applicationService from '../Application/application.service.js';

dotenv.config();

// Your custom fetch logic
async function detectCheating(videoUrl) {
    const CHEATING_API_URL = process.env.CHEATING_DETECTION_URL;

    const response = await fetch(CHEATING_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_url: videoUrl })
    });

    if (!response.ok) {
        throw new Error(`Cheating Detection API Error: ${response.statusText}`);
    }
    return response.json();
}

async function processAIJob(job) {
    // Receive applicationId
    const { applicationId, videoUrl, context } = job.data;
    
    console.log(`[AI-Worker] Analyzing video for App ID: ${applicationId}`);

    try {
        // --- STEP 1: CALL PYTHON AI ---
        const cheatingResult = await detectCheating(videoUrl);
        console.log(`[AI-Worker] Analysis Complete.`);

        // --- STEP 2: SAVE REPORT TO DATABASE ---
        await applicationService.saveCheatingResult(
            applicationId, 
            cheatingResult.cheating_percentage,
            context
        );

        console.log(`[AI-Worker] Results saved successfully.`);

    } catch (err) {
        console.error(`[AI-Worker] Analysis Failed:`, err.message);
        throw err;
    }
}

const videoAIWorker = new Worker('videoProcessing', processAIJob, { 
    connection: redisConnection
});

export default videoAIWorker;