import express from 'express'
import { authenticate, restricto } from '../Middleware/auth.middleware.js'
import { getCandidateProfile, getUserInformation } from '../Controller/user.controller.js'

const router = express.Router()

router.get('/',authenticate, getUserInformation )
router.get('/:candidateId',authenticate, restricto('employer'), getCandidateProfile )


export default router