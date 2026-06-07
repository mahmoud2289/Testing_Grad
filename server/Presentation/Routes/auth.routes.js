import express from 'express'
import { login, logout, refresh, register } from '../Controller/auth.controller.js'


const router = express.Router()

router.post('/register',register)
router.post('/login',login)
router.post('/refreshToken',refresh)
router.post('/refreshToken/logout',logout)

export default router