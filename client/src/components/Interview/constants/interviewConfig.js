import { 
  FaEye, 
  FaComments, 
  FaLightbulb, 
  FaCheckCircle, 
  FaClock 
} from 'react-icons/fa';

/**
 * Interview Configuration Constants
 * Central place for all interview-related configuration
 */

// Time limits (in seconds)
export const INTERVIEW_CONFIG = {
  // Recording time per question
  QUESTION_TIME_LIMIT: 120, // 2 minutes
  
  // Minimum recording time to be considered valid
  MIN_RECORDING_TIME: 10, // 10 seconds
  
  // Warning threshold (show warning when this much time left)
  TIME_WARNING_THRESHOLD: 30, // 30 seconds
  
  // Maximum warnings before auto-end interview
  MAX_CHEATING_WARNINGS: 3,
  
  // Practice mode time limit
  PRACTICE_TIME_LIMIT: 120,
};

// Practice questions by category
export const PRACTICE_QUESTIONS = {
  behavioral: [
    "Tell me about a time you had to handle a difficult stakeholder.",
    "Describe a situation where you had to work under pressure.",
    "Give an example of a time you showed leadership.",
    "Tell me about a time when you had to adapt to a major change.",
    "Describe a conflict you had with a coworker and how you resolved it.",
  ],
  technical: [
    "Explain the difference between REST and GraphQL.",
    "How would you optimize a slow database query?",
    "Describe your approach to code review.",
    "What is your debugging process when facing a complex issue?",
    "How do you ensure code quality in your projects?",
  ],
  situational: [
    "How would you handle a disagreement with your manager?",
    "What would you do if you missed a deadline?",
    "How would you prioritize multiple urgent tasks?",
    "What would you do if you noticed a colleague struggling?",
    "How would you handle receiving negative feedback?",
  ]
};

// Main interview questions
export const INTERVIEW_QUESTIONS = [
  {
    id: 1,
    text: "Tell me about a time you had to learn a new skill quickly. How did you approach it, and what was the outcome?",
    category: "behavioral",
    timeLimit: 120,
  },
  {
    id: 2,
    text: "Describe a challenging project you worked on and how you overcame obstacles.",
    category: "behavioral",
    timeLimit: 120,
  },
  {
    id: 3,
    text: "How do you handle feedback and criticism?",
    category: "behavioral",
    timeLimit: 120,
  },
  {
    id: 4,
    text: "Tell me about a time you had to collaborate with a difficult team member.",
    category: "behavioral",
    timeLimit: 120,
  },
  {
    id: 5,
    text: "Where do you see yourself in 5 years?",
    category: "career",
    timeLimit: 120,
  },
];

// Tips for interview success
export const INTERVIEW_TIPS = [
  { 
    id: 1,
    icon: FaEye, 
    text: "Look directly at the camera to maintain eye contact.",
    category: "presentation"
  },
  { 
    id: 2,
    icon: FaComments, 
    text: "Speak clearly and at a moderate pace.",
    category: "communication"
  },
  { 
    id: 3,
    icon: FaLightbulb, 
    text: "Ensure you are in a well-lit and quiet environment.",
    category: "environment"
  },
  { 
    id: 4,
    icon: FaCheckCircle, 
    text: "Structure your answers using the STAR method (Situation, Task, Action, Result).",
    category: "technique"
  },
  { 
    id: 5,
    icon: FaClock, 
    text: "Keep an eye on the timer to manage your response time effectively.",
    category: "time"
  },
];

// Step configuration
export const INTERVIEW_STEPS = [
  {
    id: 'introduction',
    title: 'Introduction',
    description: 'Welcome and overview of the interview process'
  },
  {
    id: 'equipment',
    title: 'Equipment Check',
    description: 'Verify your camera, microphone, and internet connection'
  },
  {
    id: 'practice',
    title: 'Practice',
    description: 'Practice answering questions to build confidence'
  },
  {
    id: 'interview',
    title: 'Interview',
    description: 'Complete your video interview'
  }
];

// Violation types for cheating detection
export const VIOLATION_TYPES = {
  TAB_SWITCH: 'tab_switch',
  WINDOW_BLUR: 'window_blur',
  FULLSCREEN_EXIT: 'fullscreen_exit',
  RIGHT_CLICK: 'right_click',
  BLOCKED_SHORTCUT: 'blocked_shortcut',
  FACE_NOT_DETECTED: 'face_not_detected',
  MULTIPLE_FACES: 'multiple_faces',
};

// Violation messages
export const VIOLATION_MESSAGES = {
  [VIOLATION_TYPES.TAB_SWITCH]: 'You switched to another tab. This has been recorded.',
  [VIOLATION_TYPES.WINDOW_BLUR]: 'You minimized or unfocused the window. This has been recorded.',
  [VIOLATION_TYPES.FULLSCREEN_EXIT]: 'You exited fullscreen mode. Please return to fullscreen.',
  [VIOLATION_TYPES.RIGHT_CLICK]: 'Right-click is disabled during the interview.',
  [VIOLATION_TYPES.BLOCKED_SHORTCUT]: 'This keyboard shortcut is disabled during the interview.',
  [VIOLATION_TYPES.FACE_NOT_DETECTED]: 'Your face is not visible. Please adjust your camera.',
  [VIOLATION_TYPES.MULTIPLE_FACES]: 'Multiple faces detected. Please ensure you are alone.',
};

// Equipment check requirements
export const EQUIPMENT_REQUIREMENTS = {
  camera: {
    minWidth: 640,
    minHeight: 480,
  },
  audio: {
    minLevel: 10, // Minimum audio level percentage to pass
  },
  network: {
    minDownload: 2, // Minimum download speed in Mbps
    minUpload: 1, // Minimum upload speed in Mbps
    maxLatency: 200, // Maximum latency in ms
  },
};

// Recording format preferences
export const RECORDING_CONFIG = {
  mimeTypes: [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ],
  videoBitsPerSecond: 2500000, // 2.5 Mbps
  audioBitsPerSecond: 128000, // 128 kbps
};

export default {
  INTERVIEW_CONFIG,
  PRACTICE_QUESTIONS,
  INTERVIEW_QUESTIONS,
  INTERVIEW_TIPS,
  INTERVIEW_STEPS,
  VIOLATION_TYPES,
  VIOLATION_MESSAGES,
  EQUIPMENT_REQUIREMENTS,
  RECORDING_CONFIG,
};
