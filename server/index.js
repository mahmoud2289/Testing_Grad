import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import connect from './Config/db.js'
import cookieParser from 'cookie-parser'
import authRouter from './Presentation/Routes/auth.routes.js'
import jobRouter from './Presentation/Routes/job.routes.js'
import otpRouter from './Presentation/Routes/otp.routes.js'
import resumeRouter from './Presentation/Routes/resume.routes.js'
import applicationRouter from './Presentation/Routes/application.routes.js'
import userRouter from './Presentation/Routes/user.routes.js'
import contractRouter from './Presentation/Routes/contract.routes.js'
import conversationRouter from './Presentation/Routes/conversation.routes.js'
import messageRouter from './Presentation/Routes/message.routes.js'
import { syncJobsToAI } from './Application/job.service.js'
import './Worker/worker.js';
import './Worker/gradingWorker.js';
import './Worker/videoProcessing.js';
import './Worker/ttsWorker.js';
import './Worker/uploadVideo.js';
import './Worker/uploadAudio.js'
import './Worker/sttWorker.js'


const app = express()
const port = 3000

// CORS must come before cookieParser and other middleware
const corsOptions = {
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'User-Agent',
    'Accept',
    'Origin',
    'X-Requested-With',
    'Access-Control-Allow-Credentials',
    'method',
  ],
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(cookieParser())
app.use(express.json())

app.use('/auth',authRouter)
app.use('/job',jobRouter)
app.use('/otp',otpRouter)
app.use('/application',applicationRouter)
app.use('/resume',resumeRouter)
app.use('/user',userRouter)
app.use('/contract',contractRouter)
app.use('/conversation',conversationRouter)
app.use('/message',messageRouter)

async function startServer(){
  try {
    // 1. Connect to Database first (Wait for it)
    await connect(); 
    console.log("✅ Database connected successfully.");

    // 2. Start the Server
    const server = app.listen(port, async () => {
      console.log(`🚀 Server running on port ${port}`);

      // 3. After server is up, Sync with AI
      // We don't await this if we want the server to accept requests immediately, 
      // but if you want to block until sync is done, add 'await'.
      // await syncJobsToAI(); 
    });

    // Graceful shutdown handling
    const gracefulShutdown = async (signal) => {
      console.log(`${signal} received. Shutting down gracefully...`);
      
      server.close(async () => {
        console.log('HTTP server closed');
        
        // Import and close Redis connections
        const { closeRedisConnections } = await import('./Config/queue.js');
        await closeRedisConnections();
        
        process.exit(0);
      });
      
      // Force exit after 10 seconds if graceful shutdown fails
      setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error("💀 Failed to start server:", error.message);
    process.exit(1); // Exit process if DB fails
  }
};

startServer();


