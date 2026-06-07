/**
 * Legacy API service file - now just re-exports from modular structure
 * 
 * The API services have been refactored into separate modules:
 * - api/auth.service.ts - Authentication & OTP
 * - api/job.service.ts - Job operations
 * - api/application.service.ts - Application management
 * - api/quiz.service.ts - Quiz/Exam operations
 * - api/user.service.ts - User profile
 * - api/resume.service.ts - Resume upload
 * - api/types.ts - All TypeScript interfaces
 * - api/base.service.ts - Base API class with common methods
 * 
 * This file maintains backward compatibility with existing imports.
 */

export * from './api/index';
