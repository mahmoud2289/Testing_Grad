import express from 'express'
import { authenticate } from '../Middleware/auth.middleware.js'
import { getConversationMessages } from '../Controller/message.controller.js'
import { verifyParticipant } from '../Middleware/conversation.middleware.js'

const router = express.Router()


router.get('/:conversationId', authenticate , verifyParticipant, getConversationMessages )


export default router