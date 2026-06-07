import express from 'express'
import { authenticate, restricto } from '../Middleware/auth.middleware.js'
import { createApplication, evaluateInterview, evaluateQuiz, generateInterviewPromptAudio, getApplicantsByEmployer, getInterviewQuestions, getInterviewResults, getJobApplications, getQuizQuestions, getQuizResult, getUserApplications, withdrawApplication } from '../Controller/application.controller.js'
import multer from 'multer';
import { uploadVideoMiddleware, uploadInterviewMiddleware } from '../Middleware/upload.middleware.js';
const router = express.Router()


router.post('/:jobId',authenticate, restricto('candidate'), createApplication )

router.get('', authenticate, restricto('candidate'), getUserApplications )
router.get('/employerApplicants', authenticate, restricto('employer'), getApplicantsByEmployer  )
router.get('/byJob/:jobId', authenticate, restricto('employer'), getJobApplications  )
router.get('/quiz/:applicationId', authenticate, restricto('candidate'), getQuizQuestions)

router.get('/interview/:applicationId', authenticate, restricto('candidate'), getInterviewQuestions )



// THIS IS FOR THE GARBAGE AVATAR, IT IS PROBABLY NOT USED THO
router.post('/interview/audio', authenticate, restricto('candidate'), generateInterviewPromptAudio )



router.post('/quiz/evaluate/:applicationId', authenticate, restricto('candidate'), uploadVideoMiddleware,  evaluateQuiz )

router.get('/quiz/result/:applicationId', authenticate, restricto('candidate'), getQuizResult )

router.post('/interview/evaluate/:applicationId', authenticate, restricto('candidate'), uploadInterviewMiddleware , evaluateInterview )

router.get('/interview/result/:applicationId', authenticate, restricto('candidate'), getInterviewResults )

router.delete('/:applicationId', authenticate, restricto('candidate'), withdrawApplication )
// Route: POST /api/upload
// 'video' is the key you must use in Postman

export default router