import dotenv from 'dotenv';

dotenv.config();

import { Worker } from 'bullmq';
import { redisConnection } from '../Config/queue.js';
import {uploadAudioFile} from '../Application/upload.service.js'
import * as applicationService from '../Application/application.service.js';




async function fetchAudioBatch(payload) {
    // payload is: [{ id: "q1", text: "..." }, { id: "q2", text: "..." }]
    const ttsUrl = process.env.TTS_URL; 

    const response = await fetch(ttsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload) 
    });

    if (!response.ok) {
        throw new Error(`TTS Service Failed: ${response.statusText}`);
    }

    // ⚠️ IMPORTANT: Adjust this based on your actual TTS Model response!
    // Scenario A: It returns a JSON with base64 strings for each ID
    return await response.json(); 
}






const worker = new Worker('generateAudio', async (job) => {
    const { applicationId, questions } = job.data;
    console.log(`[TTS-Worker] Processing Job ${job.id} for App: ${applicationId}`);

    try {
        // 1. Prepare Payload
        // We map the questions to the format your model expects: { id, text }
        // We use the question text itself as ID if you don't have a DB ID yet, 
        // or generate a temporary index.
        const ttsPayload = questions.map((q, index) => ({
            id: q._id, 
            text: q.question 
        }))
        console.log(ttsPayload)
        console.log(`[TTS-Worker] Sending batch of ${ttsPayload.length} questions to TTS Model...`);

        // 2. Get Batch Audio
        // Assumes response is like: { "0": "base64String...", "1": "base64String..." } 
        // or array: [{ id: "0", audio: "base64..." }]
        const audioResults = await fetchAudioBatch(ttsPayload);
        const audioUpdates = []
        // 3. Process Results & Upload
        // We loop through the original payload to match answers
        for (const item of ttsPayload) {
            // Find the audio data for this specific question ID
            // (Adjust logic based on your exact API response structure)
            const audioData = audioResults[item.id] || audioResults.find(r => r.id === item.id)?.audio_base64;

            if (!audioData) {
                console.warn(`[TTS-Worker] No audio returned for ID ${item.id}`);
                continue;
            }

            // Convert Base64 to Buffer
            const audioBuffer = Buffer.from(audioData, 'base64');

            // Upload to S3
            const fileName = `${Date.now()}-q${item.id}-${applicationId}.mp3`;
            const s3Url = await uploadAudioFile(audioBuffer, fileName);

            audioUpdates.push({
                _id: item.id,
                audioUrl: s3Url
            });
            // Update DB
        }
        console.log(audioUpdates)
        if (audioUpdates.length > 0) {
            await applicationService.saveInterviewAudioQuestions(applicationId, audioUpdates);
        }

        console.log(`[TTS-Worker] Job ${job.id} Completed.`);

    } catch (err) {
        console.error(`[TTS-Worker] Job ${job.id} Failed:`, err.message);
        throw err;
    }
}, { connection: redisConnection });

export default worker;