import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { resumeStorage, videoStorage, interviewStorage } from '../../Utils/storage.utils.js'; // Import from Utils


// 2. Resume Configuration (PDF & DOCX Only)
export const uploadResumeConfig = multer({
    storage: resumeStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 10MB Limit

    fileFilter: (req, file, cb) => {
        console.log("Multer received file:", file.originalname, "Type:", file.mimetype);
        const allowedMimeTypes = [
            'application/pdf',                                                         
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
            'text/plain'
        ];
        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF, DOCX, and TXT are allowed.'), false);
        }
    }
})

export const uploadVideoConfig = multer({
    storage: videoStorage, // <--- Using the Disk Storage (Not Memory)
    
    limits: { fileSize: 200 * 1024 * 1024 }, // 200MB Limit (Adjust as needed)

    fileFilter: (req, file, cb) => {
        console.log("Processing Video:", file.originalname);
        
        const allowedMimeTypes = [
            'video/mp4',
            'video/webm',
            'video/x-msvideo',
            'video/quicktime', // .mov
            'video/x-matroska' // .mkv
        ];

        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only MP4, WEBM, MOV, and MKV allowed.'), false);
        }
    }
});




export const uploadInterviewConfig = multer({
    storage: interviewStorage, // Reuse Disk Storage
    limits: { fileSize: 300 * 1024 * 1024 }, // 300MB Total Limit (Video + Audios)

    fileFilter: (req, file, cb) => {
        console.log("Processing Interview File:", file.originalname, "Field:", file.fieldname);

        // Allowed Types
        const allowedVideoTypes = [
            'video/mp4', 'video/webm', 'video/x-msvideo',
            'video/quicktime', 'video/x-matroska'
        ];
        const allowedAudioTypes = [
            'audio/mpeg', 'audio/wav', 'audio/webm', 
            'audio/mp4', 'audio/aac', 'audio/ogg'
        ];

        // 1. Check Video Field
        if (file.fieldname === 'video') {
            if (allowedVideoTypes.includes(file.mimetype)) {
                return cb(null, true);
            }
        } 
        // 2. Check Audio Field
        else if (file.fieldname === 'audioFiles') {
            if (allowedAudioTypes.includes(file.mimetype)) {
                return cb(null, true);
            }
        }

        // If no match
        cb(new Error(`Invalid file type for ${file.fieldname}.`), false);
    }
});









export async function uploadResumeMiddleware(req,res,next) {
    const upload = uploadResumeConfig.single('file'); 

    upload(req, res, (err) => {
        if (err) {
            // Catches Multer errors (Size) & Custom errors (Type)
            return res.status(400).json({error: err.message });
        }
        next();
    });
};



export function uploadVideoMiddleware(req, res, next) {
    const upload = uploadVideoConfig.single('file'); 

    upload(req, res, (err) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        next();
    });
};



export function uploadInterviewMiddleware(req, res, next) {
    // We use .fields() here instead of .single()
    const upload = uploadInterviewConfig.fields([
        { name: 'video', maxCount: 1 },       // The cheating detection video
        { name: 'audioFiles', maxCount: 20 }  // The answers
    ]);

    upload(req, res, (err) => {
        if (err) {
            // Catches Multer errors (Size) & Custom errors (Type)
            return res.status(400).json({ error: err.message });
        }
        next();
    });
};