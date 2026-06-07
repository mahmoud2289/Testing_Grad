import { Worker } from 'bullmq';
import fs from 'fs';
import { redisConnection, videoProcessingQueue} from '../Config/queue.js'; 
import * as applicationService from '../Application/application.service.js';

// Import YOUR existing service
import { uploadVideoFile } from '../Application/upload.service.js'; 

async function processUploadJob(job) {
    // 1. Extract Data (Using applicationId)
    const { applicationId, file, context } = job.data; 
    
    console.log(`[Upload-Worker] Starting Upload for App ID: ${applicationId} (Context: ${context})`);

    try {
        // --- STEP 1: UPLOAD TO AWS ---
        console.log(`[Upload-Worker] Uploading to AWS...`);
        const awsVideoUrl = await uploadVideoFile(file);
        console.log(`[Upload-Worker] Upload Complete: ${awsVideoUrl}`);

        // --- STEP 2: SAVE URL TO DATABASE ---
        await applicationService.saveVideoUrl(applicationId, awsVideoUrl, context);

        // --- STEP 3: TRIGGER AI WORKER ---
        console.log(`[Upload-Worker] Handing off to AI Worker...`);
        
        await videoProcessingQueue.add('videoProcessing', {
            applicationId: applicationId, // Passing applicationId forward
            videoUrl: awsVideoUrl,
            context: context
        });

    } catch (err) {
        console.error(`[Upload-Worker] Job Failed:`, err.message);
        throw err; 
    } finally {
        // --- CLEANUP ---
        try {
            if (file && file.path && fs.existsSync(file.path)) {
                await fs.promises.unlink(file.path);
            }
        } catch (cleanupErr) {
            console.error(`[Upload-Worker] Cleanup Warning:`, cleanupErr);
        }
    }
}

const videoUploadWorker = new Worker('uploadVideo', processUploadJob, { 
    connection: redisConnection
});

export default videoUploadWorker;