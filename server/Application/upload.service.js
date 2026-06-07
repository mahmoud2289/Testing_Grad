import fs from 'fs';
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { cloudinary } from '../Config/cloudinary.js';
import { s3Client, BUCKET_NAME, AWS_REGION } from '../Config/aws.config.js';

export async function uploadResumeFile(filePath) {
    if (!fs.existsSync(filePath)) throw new Error(`File not found at ${filePath}`);

    const result = await cloudinary.uploader.upload(filePath, {
        folder: 'resumes',
        resource_type: 'auto'
    });

    return {
        url: result.secure_url,
        publicId: result.public_id
    };
}




export async function uploadVideoFile(file) {
    try {
        // 1. Prepare File Content
        // If using diskStorage, we must create a stream from the path.
        // If using memoryStorage, we use the buffer directly.
        let bodyContent;
        if (file.path) {
            bodyContent = fs.createReadStream(file.path);
        } else if (file.buffer) {
            bodyContent = file.buffer;
        } else {
            throw new Error("File content (buffer or path) is missing.");
        }

        // 2. Create unique file name
        const cleanName = file.originalname.replace(/\s+/g, '-');
        const fileName = `${Date.now()}-${cleanName}`;

        // 3. Prepare the upload command
        const uploadParams = {
            Bucket: BUCKET_NAME,
            Key: fileName,
            Body: bodyContent,
            ContentType: file.mimetype 
        };

        console.log(`Uploading ${fileName} to AWS...`);

        // 4. Send to S3
        await s3Client.send(new PutObjectCommand(uploadParams));

        console.log(`Upload successful: ${fileName}`);

        // 5. Return the URL
        return `https://${BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com/${fileName}`;

    } catch (error) {
        console.error("Error uploading to AWS:", error.message);
        throw new Error("AWS Upload Failed");
    }
}



export async function uploadAudioFile(fileInput, filename, contentType = 'audio/mpeg') {
    try {
        let bodyContent;

        // CASE 1: It's a Multer File Object with a Path (Disk Storage)
        if (fileInput.path) {
            bodyContent = fs.createReadStream(fileInput.path);
        } 
        // CASE 2: It's a Multer File Object with a Buffer (Memory Storage)
        else if (fileInput.buffer) {
            bodyContent = fileInput.buffer;
        }
        // CASE 3: It is a raw Buffer directly
        else if (Buffer.isBuffer(fileInput)) {
            bodyContent = fileInput;
        }
        else {
            throw new Error("Invalid file input: Must be file path, file object, or buffer.");
        }

        const key = `interview-audio/${filename}`; 
        
        const uploadParams = {
            Bucket: BUCKET_NAME,
            Key: key,
            Body: bodyContent,
            ContentType: contentType 
        };

        console.log(`[Upload] Uploading ${key} to AWS...`);
        await s3Client.send(new PutObjectCommand(uploadParams));

        return `https://${BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com/${key}`;

    } catch (error) {
        console.error("[Upload] Error uploading to AWS:", error.message);
        throw new Error("AWS Upload Failed");
    }
}


export async function uploadFile(file) {
  // 1. Sanitize the filename: Remove ALL spaces
  // Example: "My Resume Ver 1.pdf" -> "MyResumeVer1.pdf"
  const cleanOriginalName = file.originalname.replace(/\s+/g, '');

  // 2. Create unique key
  const fileName = `${Date.now()}-${cleanOriginalName}`;

  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: fileName,
    Body: file.buffer,
    ContentType: file.mimetype,
  };

  await s3Client.send(new PutObjectCommand(params));
  
  return {
    url: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`,
    originalName: file.originalname // We keep the original (with spaces) for the UI display
  };
}