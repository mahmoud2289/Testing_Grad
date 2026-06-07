import dotenv from 'dotenv';

dotenv.config();

import { Worker } from 'bullmq';
import { redisConnection, openendedGradingQueue } from '../Config/queue.js'; // Import NEXT queue
import * as applicationService from '../Application/application.service.js';

// Mock STT Function (Replace with your actual Python/Whisper API call)
async function transcribeAudio(payload) {
    
    const sttUrl = process.env.STT_URL; 
    console.log(`[STT-Worker] Sending request to STT Service at ${sttUrl}`);
    const response = await fetch(sttUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload) 
    });

    if (!response.ok) {
        throw new Error(`STT Service Failed: ${response.statusText}`);
    }
    return await response.json(); 
}

async function processSTTJob(job) {
    const { applicationId, answers, context } = job.data;
    // answers = [{ _id: "...", audioUrl: "..." }, ...]

    console.log(`[STT-Worker] Transcribing ${answers.length} audios for App: ${applicationId}`);

    

    try {
            const payload = {items:answers}
            console.log(`[STT-Worker] Transcribing `);
            console.log(answers)
            // Call your AI Service
            const Data = await transcribeAudio(payload);
            const transcribedAnswers = Data.results
        console.log("Transcribed Answers:", transcribedAnswers);

        // 2. SAVE to DB (Atomic) 💾
        await applicationService.saveInterviewTranscripts(applicationId, transcribedAnswers);


        console.log(`[STT-Worker] Preparing payload for Grading Worker...`);
        const gradingPayload = await applicationService.prepareInterviewGradingPayload(
            applicationId, 
            transcribedAnswers
        );

        // 3. Trigger Grading Worker 🎓

        console.log(`[STT-Worker] Handing off to Grading Worker...`);
        
        await openendedGradingQueue.add('openGrading', {
            applicationId: applicationId,
            questions: gradingPayload,
            context
        });

    } catch (err) {
        console.error(`[STT-Worker] Failed:`, err.message);
        throw err;
    }
}

const sttWorker = new Worker('transcribeAudio', processSTTJob, { 
    connection: redisConnection
});

export default sttWorker;