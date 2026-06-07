import multer from 'multer';
import path from 'path';
import fs from 'fs';

export const resumeStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = 'uploads/';
        // Your safety check: create folder if missing
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Your unique naming logic
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});


export const videoStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Different folder for videos so we don't mix 2MB PDFs with 100MB MP4s
        const uploadPath = 'temp_videos/'; 
        
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        
        // Sanitize the name (Replace spaces with dashes)
        // AWS S3 works better without spaces in filenames
        const cleanName = file.originalname.replace(/\s+/g, '-');
        
        cb(null, uniqueSuffix + '-' + cleanName);
    }
});


export const interviewStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Dedicated folder for interview bundles
        const uploadPath = 'temp_interviews/'; 
        
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        
        // Sanitize: remove spaces, simplify
        const cleanName = file.originalname.replace(/\s+/g, '-');
        
        // Helpful Prefix: "audio-" or "video-" based on fieldname
        // This makes debugging easier when looking at the folder
        const prefix = file.fieldname === 'video' ? 'proctor-' : 'answer-';
        
        cb(null, prefix + uniqueSuffix + '-' + cleanName);
    }
});