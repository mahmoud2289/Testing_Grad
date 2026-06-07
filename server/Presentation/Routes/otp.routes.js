import express from 'express'
import { receiveOtp, sendOtp } from '../Controller/otp.controller.js'
const router = express.Router()

router.post('/send',sendOtp)
router.post('/receive',receiveOtp)



export default router
