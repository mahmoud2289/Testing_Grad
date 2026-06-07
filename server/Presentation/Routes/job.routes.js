import express from 'express'
import { changeJobStatus, createJob, deleteJob, getJobById, getJobManualQuestions, getJobs, getRecommendedJobs, getUserJobs, manualInterviewQuestions, manualQuizQuestions, recordInteraction } from '../Controller/job.controller.js'
import { authenticate, restricto } from '../Middleware/auth.middleware.js'
import { checkJobOwnership } from '../Middleware/checkJobOwnership.js'

const router = express.Router()

router.post('/', authenticate, restricto('employer') ,createJob)
router.get('/', authenticate, restricto('employer','candidate') , getJobs )
router.get('/userJobs', authenticate, restricto('employer') , getUserJobs )
router.get('/:jobId', authenticate, restricto('employer','candidate') , getJobById )

router.put('/:jobId',authenticate,restricto('employer'),changeJobStatus)

router.delete('/:jobId',authenticate, restricto('employer'), deleteJob )

router.post('/recommend', authenticate,restricto('candidate'), getRecommendedJobs )
router.post('/interact/:jobId', authenticate, restricto('candidate'), recordInteraction )

router.patch('/:jobId/manual-quiz', authenticate, restricto('employer'),checkJobOwnership, manualQuizQuestions)
router.patch('/:jobId/manual-interview', authenticate, restricto('employer'),checkJobOwnership, manualInterviewQuestions)

router.get('/:jobId/questions', authenticate, restricto('employer'), checkJobOwnership, getJobManualQuestions )
export default router