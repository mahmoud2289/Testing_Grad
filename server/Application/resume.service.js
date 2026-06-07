// import { resumeParsingQueue } from "../Config/queue.js";
import { uploadResumeFile } from './upload.service.js'
import * as llmService from './api.service.js'
import * as resumeRepository from '../DataAccess/Repositories/resume.repository.js'
import * as userRepository from '../DataAccess/Repositories/user.repository.js'
import fs from 'fs'
import path from 'path'

export async function uploadResume(userId, file) {
    const { path: filePath, originalname: originalName } = file;

    console.log(`[ResumeService] Processing for User: ${userId}`);

    try {
        // 1. Parallel Execution
        const [cloudResult, parsedData] = await Promise.all([
            uploadResumeFile(filePath),
            parseResumeWithAI(filePath, originalName)
        ]);
        const url = cloudResult.url
        const publicId = cloudResult.publicId
        const parsedResume = parsedData.data

        console.log("Before LLM")
        const cleanedResumeParsing = await llmService.cleanParsedResume(parsedResume)
        console.log("After LLM")
        const resume = await resumeRepository.saveResume(userId, url, publicId, cleanedResumeParsing)

        // 3. Cleanup Success
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        return resume;

    } catch (error) {
        // Cleanup Failure
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        throw error;
    }
}


// helper fetch function for resume parsing
export async function parseResumeWithAI(filePath, originalName) {
    const fileBuffer = fs.readFileSync(filePath);
    const formData = new FormData();

    // 1. Detect Mime Type
    const ext = path.extname(originalName).toLowerCase();
    const mimeTypes = {
        '.pdf': 'application/pdf',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        '.txt': 'text/plain'
    };
    const mimeType = mimeTypes[ext] || 'application/octet-stream';

    // 2. Prepare Form Data
    const blob = new Blob([fileBuffer], { type: mimeType });
    formData.append('file', blob, originalName);

    // 3. Send Request
    const response = await fetch(process.env.PARSING_URL, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${process.env.PARSING_SECRET_KEY}` },
        body: formData
    });

    if (!response.ok) {
        throw new Error(`AI Parsing Failed: ${response.statusText}`);
    }

    return await response.json();
}
