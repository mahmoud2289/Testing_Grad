import express from 'express'
import { authenticate } from '../Middleware/auth.middleware.js'
import { uploadResumeMiddleware } from '../Middleware/upload.middleware.js'
import { uploadResume } from '../Controller/resume.controller.js'


const router = express.Router()


router.post('/', authenticate, uploadResumeMiddleware, uploadResume )


export default router