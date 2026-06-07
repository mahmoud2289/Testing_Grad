// User and Authentication Types
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'candidate' | 'employer';
  emailStatus: 'verified' | 'unverified';
  resume?: Resume;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  fullName: string;
  email: string;
  password: string;
  role: 'candidate' | 'employer';
  // Candidate specific
  cvUri?: string;
  skills?: string[];
  // Employer specific
  companyName?: string;
  position?: string;
  companySize?: string;
}

// Job Types
export interface Job {
  _id: string;
  jobTitle: string;
  companyName: string;
  location: string;
  jobDescription: string;
  jobRequirements: string;
  skills: string[];
  salaryRange?: string;
  employmentType: 'fullTime' | 'partTime' | 'contract' | 'internship';
  benefits?: {
    healthInsurance?: boolean;
    paidTimeOff?: boolean;
    remoteWork?: boolean;
    stockOptions?: boolean;
    retirement401k?: boolean;
    gymMembership?: boolean;
  };
  status: 'active' | 'inactive';
  createdAt: string;
  employerId: string;
}

export interface CreateJobData {
  jobTitle: string;
  companyName: string;
  location: string;
  jobDescription: string;
  jobRequirements: string;
  skills: string[];
  salaryRange?: string;
  employmentType: 'fullTime' | 'partTime' | 'contract' | 'internship';
  benefits?: {
    healthInsurance?: boolean;
    paidTimeOff?: boolean;
    remoteWork?: boolean;
    stockOptions?: boolean;
    retirement401k?: boolean;
    gymMembership?: boolean;
  };
}

// Application Types
export interface Application {
  _id: string;
  jobId: string;
  userId: string;
  status: 'pending' | 'reviewing' | 'interview' | 'rejected' | 'accepted';
  appliedAt: string;
  job?: Job;
  quizScore?: number;
  quizCompleted?: boolean;
  rejectionReason?: string;
  quizAvailable?: boolean;
}

// Quiz Types
export interface QuizQuestion {
  _id: string;
  question: string;
  options?: { A: string; B: string; C: string; D: string };
  answer?: string;
  type: 'mcq' | 'open';
}

export interface QuizData {
  isReady: boolean;
  questions?: {
    mcq: QuizQuestion[];
    open: QuizQuestion[];
  };
}

export interface QuizAnswers {
  mcq: Array<{ questionId: string; answer: string }>;
  open: Array<{ questionId: string; answer: string }>;
}

// Resume Types
export interface ParsedResume {
  summary?: string;
  experience?: Array<{
    title?: string;
    responsibilities?: string[];
  }>;
  projects?: Array<{
    name?: string;
    description?: string;
  }>;
  skills?: {
    technicalSkills?: string[];
    softSkills?: string[];
  };
  education?: Array<{
    degree?: string;
    field?: string;
    institution?: string;
    gpa?: string;
  }>;
}

export interface Resume {
  _id: string;
  user: string;
  url: string;
  publicId: string;
  parsedResume?: ParsedResume;
}

export interface ResumeUploadResponse {
  message: string;
  resume: Resume;
}
