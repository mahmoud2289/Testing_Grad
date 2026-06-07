import express from 'express'
import multer from 'multer'
import { authenticate, restricto } from '../Middleware/auth.middleware.js';
import { initiateContract, signContract, viewContract } from '../Controller/contract.controller.js';


const router = express.Router()


const storage = multer.memoryStorage();
const upload = multer({ storage: storage });


router.post('/:applicationId', authenticate, restricto('employer'), upload.array('files'),initiateContract )
router.post('/sign/:contractId', authenticate, restricto('candidate'), signContract )

router.get('/:applicationId', authenticate, restricto('candidate','employer'), viewContract )

export default router