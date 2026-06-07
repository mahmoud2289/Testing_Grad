// workers/quizWorker.js
import dotenv from 'dotenv';

dotenv.config();
import { Worker } from 'bullmq';
import { redisConnection } from '../Config/queue.js'
import * as applicationService from '../Application/application.service.js';

// Helper function for external API calls
async function fetchScores(questions) {
    const response = await fetch(process.env.GRADING_URL, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            questions:questions
        })
    });

    if (!response.ok) {
        throw new Error(`FastAPI Error : ${response.statusText}`);
    }
    return response.json();
}

// The Worker Definition
const worker = new Worker('openGrading', async function processOpenGrading(job) {
    const { applicationId, questions, context } = job.data;
    // question contain the question id, with the user answer, and skill
    console.log(`[Worker] Starting Job ${job.id} for App: ${applicationId}`);

    try {
        // --- SEQUENTIAL EXECUTION START ---
        console.log("HELLLLLLLLLLLLLLLLLLLOOOOOOOOOOOOOOOOOOOOOOO")
        // 1. Fetch MCQs first (Wait for it to finish)
        console.log(`[Worker] Job ${job.id}: Fetching Scores...`);
        const gradedQuestions = await fetchScores(questions);
        console.log("OUTPUT OF EVALUATION--------------------",gradedQuestions)
        console.log(`[Worker] Job ${job.id}: Saving to database...`);
        await applicationService.saveOpenScores(
            applicationId,
            gradedQuestions.results,
            context
        );

        console.log(`[Worker] Job ${job.id} Completed Successfully.`);

    } catch (err) {
        console.log(err)
        console.error(`[Worker] Job ${job.id} Failed:`, err.message);
        throw err; // Throwing triggers BullMQ's retry logic
    }
}, { connection: redisConnection });

export default worker;