// Central export file for all API services
// This maintains backward compatibility with existing imports

import { authService } from './auth.service';
import { jobService } from './job.service';
import { applicationService } from './application.service';
import { quizService } from './quiz.service';
import { userService } from './user.service';
import { resumeService } from './resume.service';

// Export all types
export * from './types';

// Export API URL
export { API_URL } from './base.service';

// Combined API service object for backward compatibility
export const apiService = {
  // Token management (from base service)
  setAccessToken: authService.setAccessToken.bind(authService),
  getAccessToken: authService.getAccessToken.bind(authService),
  clearAccessToken: authService.clearAccessToken.bind(authService),
  
  // Auth methods
  login: authService.login.bind(authService),
  signup: authService.signup.bind(authService),
  sendOtp: authService.sendOtp.bind(authService),
  verifyOtp: authService.verifyOtp.bind(authService),
  refreshToken: authService.refreshToken.bind(authService),
  logout: authService.logout.bind(authService),
  getCurrentUser: authService.getCurrentUser.bind(authService),
  updateUser: userService.updateUser.bind(userService),
  
  // Job methods
  getJobs: jobService.getJobs.bind(jobService),
  getJobById: jobService.getJobById.bind(jobService),
  getUserJobs: jobService.getUserJobs.bind(jobService),
  createJob: jobService.createJob.bind(jobService),
  changeJobStatus: jobService.changeJobStatus.bind(jobService),
  deleteJob: jobService.deleteJob.bind(jobService),
  getRecommendedJobs: jobService.getRecommendedJobs.bind(jobService),
  recordInteraction: jobService.recordInteraction.bind(jobService),
  
  // Application methods
  createApplication: applicationService.createApplication.bind(applicationService),
  getUserApplications: applicationService.getUserApplications.bind(applicationService),
  getApplicantsByEmployer: applicationService.getApplicantsByEmployer.bind(applicationService),
  getJobApplications: applicationService.getJobApplications.bind(applicationService),
  updateApplicationStatus: applicationService.updateApplicationStatus.bind(applicationService),
  
  // Quiz methods
  getQuizQuestions: quizService.getQuizQuestions.bind(quizService),
  evaluateQuiz: quizService.evaluateQuiz.bind(quizService),
  getQuizResult: quizService.getQuizResult.bind(quizService),
  
  // User methods
  getUserInformation: userService.getUserInformation.bind(userService),
  
  // Resume methods
  uploadResume: resumeService.uploadResume.bind(resumeService),
};

// Export individual services for direct use if needed
export {
  authService,
  jobService,
  applicationService,
  quizService,
  userService,
  resumeService,
};
