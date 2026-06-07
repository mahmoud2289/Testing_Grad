import express from 'express'
import { authenticate, restricto } from '../Middleware/auth.middleware.js';
import { findOrCreateConversation } from '../Controller/conversation.controller.js';

const router = express.Router()

router.post('/', authenticate, findOrCreateConversation )


export default router