import fs from 'fs';
import { Worker } from 'bullmq';
import { redisConnection, sttQueue } from '../Config/queue.js'; // Import NEXT queue
import * as applicationService from '../Application/application.service.js';
import { uploadAudioFile } from '../Application/upload.service.js'; // Reusing your uploader

async function processAudioJob(job) {
    const { applicationId, files, map, context } = job.data;
    
    console.log(`[Audio-Worker] Uploading ${files.length} answers for App: ${applicationId}`);

    const uploadedAudioAnswers = [];

    try {
        // 1. SEQUENTIAL LOOP (One by One) 🐢
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const questionId = map[i];

            // Create a unique name to prevent collisions
            const cleanName = file.originalname.replace(/\s+/g, '-');
            const uniqueName = `${Date.now()}-${i}-${cleanName}`;

            console.log(`[Audio-Worker] Uploading file ${i + 1}/${files.length}...`);

            // Await the upload before moving to the next iteration
            const s3Url = await uploadAudioFile(file, uniqueName);

            uploadedAudioAnswers.push({
                id: questionId,
                url: s3Url
            });
        }

        console.log("Uploaded Answers:", uploadedAudioAnswers);

        // 2. SAVE to DB 💾
        await applicationService.saveInterviewAudioAnswers(applicationId, uploadedAudioAnswers);

        // 3. Trigger STT Worker 🗣️
        await sttQueue.add('transcribeAudio', {
            applicationId: applicationId,
            answers: uploadedAudioAnswers,
            context
        });

        console.log("Testing ends here");
        console.log(`[Audio-Worker] Handed off to STT Worker.`);

    } catch (err) {
        console.error(`[Audio-Worker] Failed:`, err.message);
        throw err;
    } finally {
        // 4. Cleanup Disk 🧹
        if (files && files.length > 0) {
            files.forEach(file => {
                if (file.path && fs.existsSync(file.path)) {
                    fs.unlink(file.path, () => {}); 
                }
            });
        }
    }
}

const audioUploadWorker = new Worker('uploadAudio', processAudioJob, { 
    connection: redisConnection
});

export default audioUploadWorker;