// workers/quizWorker.js
import dotenv from 'dotenv';

dotenv.config();
import { Worker } from 'bullmq';
import { redisConnection } from '../Config/queue.js'
import {generateAudio} from '../Config/queue.js'
import * as applicationService from '../Application/application.service.js';

// Helper function for external API calls
async function fetchQuestions(skills, num, mode) {
    const response = await fetch(process.env.QG_URL, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.QG_SECRET_KEY}`
        },
        body: JSON.stringify({
            skills: skills,
            num_questions: num,
            mode: mode
        })
    });

    if (!response.ok) {
        throw new Error(`FastAPI Error [${mode}]: ${response.statusText}`);
    }
    return response.json();
}

// The Worker Definition
const worker = new Worker('questionGeneration', async function processQuestionGeneration(job) {
    const { applicationId, skills,context } = job.data;
    console.log(`[Worker] Starting Job ${job.id} for App: ${applicationId}`);

    try {

        const application = await applicationService.questionGenerator(applicationId,skills,context)
        // --- SEQUENTIAL EXECUTION START ---
        
        // 1. Fetch MCQs first (Wait for it to finish)
        // console.log(`[Worker] Job ${job.id}: Fetching MCQs...`);
        // const mcqQuestions = await fetchQuestions(skills, 2, 'mcq');

        // // 2. Then Fetch Quiz Open Ended
        // console.log(`[Worker] Job ${job.id}: Fetching Quiz Open-Ended...`);
        // const quizOpenQuestions = await fetchQuestions(skills, 1, 'open');

        // // 3. Finally, Fetch Interview Open Ended
        // console.log(`[Worker] Job ${job.id}: Fetching Interview Questions...`);
        // const interviewOpenQuestions = await fetchQuestions(skills, 1, 'open');

        // --- SEQUENTIAL EXECUTION END ---

        // 4. Delegate Database Logic to Service
        // console.log(`[Worker] Job ${job.id}: Saving to database...`);
        // const application = await applicationService.saveQuestions(
        //     applicationId,
        //     mcqQuestions.data,
        //     quizOpenQuestions.data,
        //     interviewOpenQuestions.data
        // );

        console.log(`[Worker] Job ${job.id} Completed Successfully.`);
        // const interviewQuestions = application.interview.questions
        // // at the end of the question generation, we pass the generated interview questions to the TTS Queue
        // await generateAudio.add('generateAudio', {
        //     applicationId: applicationId,
        //     questions: interviewQuestions
        // });

    } catch (err) {
        console.error(`[Worker] Job ${job.id} Failed:`, err.message);
        throw err; // Throwing triggers BullMQ's retry logic
    }
}, { connection: redisConnection });

export default worker;