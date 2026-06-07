import { useState, useEffect, useRef, useCallback } from 'react';
import styles from './Exam.module.css';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import ExamQuestion from '../components/Candidate/Exams/ExamQuestion';
import { FaClock, FaQuestionCircle, FaCheckCircle, FaFlag, FaTrophy, FaRedo, FaHome, FaDownload, FaExclamationTriangle, FaShieldAlt, FaExpand } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { EvaluateExam, getExamQuestions } from '../services/Questions';
import { useCheatingPrevention } from '../components/Interview/hooks';
// Exam configuration
const examConfig = {
  title: "Job Assessment",
  description: "Complete the following questions to assess your skills for this position.",
  duration: 30, // minutes
  passingScore: 70,
};

// Helper function to convert backend MCQ data to component format
const transformMcqQuestions = (mcqQuestions) => {
  if (!mcqQuestions || !Array.isArray(mcqQuestions)) return [];
  
  return mcqQuestions.map((q, index) => {
    // Convert options object {A: '...', B: '...', C: '...', D: '...'} to array
    const optionsArray = q.options ? 
      ['A', 'B', 'C', 'D'].map(key => q.options[key]).filter(Boolean) : [];
    
    // Convert answer letter (A, B, C, D) to index (0, 1, 2, 3)
    const answerIndex = q.answer ? q.answer.charCodeAt(0) - 65 : 0;
    
    return {
      id: q._id || index + 1,
      text: q.question,
      options: optionsArray,
      correctAnswer: answerIndex,
      type: 'mcq'
    };
  });
};

// Helper function to transform open questions
const transformOpenQuestions = (openQuestions) => {
  if (!openQuestions || !Array.isArray(openQuestions)) return [];
  
  return openQuestions.map((q, index) => ({
    id: q._id || `open-${index + 1}`,
    text: q.question,
    type: 'open'
  }));
};

export default function Exam() {
  const [examState, setExamState] = useState('intro'); // 'intro', 'active', 'review', 'completed'
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [openAnswers, setOpenAnswers] = useState({}); // For open-ended questions
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [timeRemaining, setTimeRemaining] = useState(examConfig.duration * 60);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [score, setScore] = useState(null);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [stream, setStream] = useState(null);
  const [mcqQuestions, setMcqQuestions] = useState([]);
  const [openQuestions, setOpenQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [questionsReady, setQuestionsReady] = useState(false);
  // Use refs to access current values in callbacks without causing re-renders
  const isRecordingRef = useRef(false);
  const streamRef = useRef(null);
  const [applicationId, setApplicationId] = useState(null);
  const { auth } = useAuth();
  
  // Cheating prevention hook
  const {
    isFullscreen,
    tabVisible,
    windowFocused,
    violations,
    warningCount,
    maxWarnings,
    isInterviewActive,
    requestFullscreen,
    startProtection,
    stopProtection,
    getViolationSummary,
  } = useCheatingPrevention();

  // State for showing violation warning
  const [showViolationWarning, setShowViolationWarning] = useState(false);
  const [lastViolation, setLastViolation] = useState(null);
  
  // Combined questions for navigation (MCQ first, then open questions)
  const allQuestions = [...mcqQuestions, ...openQuestions];
  const currentQuestion = allQuestions[currentQuestionIndex];
  // Start camera and recording
  const startCamera = async () => {
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 320, height: 240 },
        audio: false
      });
      
      setStream(mediaStream);
      streamRef.current = mediaStream;

      // Start recording - check for supported mimeType
      let options = { mimeType: 'video/webm;codecs=vp9' };
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'video/webm;codecs=vp8' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options = { mimeType: 'video/webm' };
          if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { mimeType: '' };
          }
        }
      }
      
      const mediaRecorder = new MediaRecorder(mediaStream, options);
      
      mediaRecorderRef.current = mediaRecorder;
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          setRecordedChunks(prev => [...prev, event.data]);
        }
      };

      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      isRecordingRef.current = true;
    } catch (err) {
      console.error('Error accessing camera:', err);
      setCameraError('Unable to access camera. Please ensure camera permissions are granted.');
    }
  };
  // Download recorded video
  const downloadRecording = () => {
    if (recordedChunks.length > 0) {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `exam-recording-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
    }
  };
  const location = useLocation();
  useEffect(()=>{
    const state = location.state;
    if (state?.applicationId) {
      const data = state.applicationId; 
      setApplicationId(data);
    }
  },[location.state])
  // Effect to assign stream to video element when both are available
  useEffect(() => {
    if (videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [examState, stream]);

  // Track violations and show warnings
  useEffect(() => {
    if (violations.length > 0 && examState === 'active') {
      const latest = violations[violations.length - 1];
      setLastViolation(latest);
      setShowViolationWarning(true);
      
      // Auto-hide warning after 5 seconds
      const timeout = setTimeout(() => {
        setShowViolationWarning(false);
      }, 5000);
      
      return () => clearTimeout(timeout);
    }
  }, [violations, examState]);

  // Auto-submit if max warnings exceeded
  useEffect(() => {
    if (warningCount >= maxWarnings && examState === 'active') {
      // Force submit the exam due to too many violations
      handleForceSubmit();
    }
  }, [warningCount, maxWarnings, examState]);

  // Force submit due to violations
  const handleForceSubmit = useCallback(() => {
    stopCamera();
    stopProtection();
    
    let correctCount = 0;
    mcqQuestions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correctCount++;
      }
    });
    
    const percentage = mcqQuestions.length > 0 
      ? Math.round((correctCount / mcqQuestions.length) * 100) 
      : 0;
    
    setScore({
      correct: correctCount,
      total: mcqQuestions.length,
      percentage,
      passed: false, // Auto-fail due to cheating
      disqualified: true,
      violations: getViolationSummary()
    });
    setExamState('completed');
    setShowConfirmSubmit(false);
  }, [mcqQuestions, answers, stopProtection, getViolationSummary]);

  // Stop camera and recording
  const stopCamera = useCallback(() => {
    if (mediaRecorderRef.current && isRecordingRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      isRecordingRef.current = false;
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      setStream(null);
      streamRef.current = null;
    }
  }, []);

  // Fetch questions from backend
  const fetchQuestions = useCallback(async () => {
    if (!applicationId) {
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await getExamQuestions(applicationId, auth?.accessToken);
      
      if (response&&response.isReady) {
        const transformedMcq = transformMcqQuestions(response.questions?.mcqQuestions);
        const transformedOpen = transformOpenQuestions(response.questions?.openQuestions);
        
        setMcqQuestions(transformedMcq);
        setOpenQuestions(transformedOpen);
        setQuestionsReady(true);
      } else {
        setQuestionsReady(false);
      }
    } catch (error) {
      console.error("Error fetching exam questions:", error);
    } finally {
      setIsLoading(false);
    }
  }, [applicationId, auth?.accessToken]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Timer effect
  useEffect(() => {
    if (examState !== 'active') return;
    
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Stop recording when time runs out
          if (mediaRecorderRef.current && isRecordingRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            isRecordingRef.current = false;
          }
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            setStream(null);
            streamRef.current = null;
          }
          
          // Auto-submit when time runs out
          let correctCount = 0;
          mcqQuestions.forEach((question, index) => {
            if (answers[index] === question.correctAnswer) {
              correctCount++;
            }
          });
          const totalQuestions = allQuestions.length;
          const percentage = totalQuestions > 0 ? Math.round((correctCount / mcqQuestions.length) * 100) : 0;
          setScore({
            correct: correctCount,
            total: mcqQuestions.length,
            percentage,
            passed: percentage >= examConfig.passingScore
          });
          setExamState('completed');
          setShowConfirmSubmit(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examState, answers, mcqQuestions, allQuestions.length]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartExam = async () => {
    if (!questionsReady || allQuestions.length === 0) {
      console.error("Questions not ready yet");
      return;
    }
    
    // Start cheating protection (fullscreen, tab detection, etc.)
    await startProtection();
    
    setExamState('active');
    setTimeRemaining(examConfig.duration * 60);
    // Start camera after state change so video element is rendered
    await startCamera();
  };

  const handleAnswerSelect = (answerIndex) => {
    const question = allQuestions[currentQuestionIndex];
    if (question?.type === 'open') {
      // For open questions, answerIndex is actually the text answer
      setOpenAnswers(prev => ({
        ...prev,
        [currentQuestionIndex]: answerIndex
      }));
    } else {
      // For MCQ questions
      setAnswers(prev => ({
        ...prev,
        [currentQuestionIndex]: answerIndex
      }));
    }
  };

  const handleToggleFlag = () => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(currentQuestionIndex)) {
        newSet.delete(currentQuestionIndex);
      } else {
        newSet.add(currentQuestionIndex);
      }
      return newSet;
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < allQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setShowConfirmSubmit(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleGoToQuestion = (index) => {
    setCurrentQuestionIndex(index);
  };

  const handleSubmitExam = async () => {
    // Stop recording and cheating protection
    stopCamera();
    stopProtection();
    
    // Calculate score for MCQ questions only
    let correctCount = 0;
    mcqQuestions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correctCount++;
      }
    });
    
    const percentage = mcqQuestions.length > 0 
      ? Math.round((correctCount / mcqQuestions.length) * 100) 
      : 0;
    
    // Get violation summary for submission
    const violationSummary = getViolationSummary();
    
    setScore({
      correct: correctCount,
      total: mcqQuestions.length,
      percentage,
      passed: percentage >= examConfig.passingScore && warningCount < maxWarnings,
      openAnswers: openAnswers,
      violations: violationSummary
    });
    setExamState('completed');
    setShowConfirmSubmit(false);

    // Transform answers to the required format
    const formattedAnswers = {
      mcq: mcqQuestions.map((question, index) => ({
        _id: question.id,
        answer: answers[index] !== undefined 
          ? String.fromCharCode(65 + answers[index]) // Convert 0,1,2,3 to A,B,C,D
          : null
      })).filter(item => item.answer !== null),
      open: openQuestions.map((question, index) => ({
        _id: question.id,
        answer: openAnswers[mcqQuestions.length + index] || null
      })).filter(item => item.answer !== null)
    };

    const data = await EvaluateExam(applicationId, recordedChunks, formattedAnswers, auth?.accessToken, violations);
  };

  const handleRetakeExam = () => {
    // Stop any active protection first
    stopProtection();
    
    setExamState('intro');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setOpenAnswers({});
    setFlaggedQuestions(new Set());
    setTimeRemaining(examConfig.duration * 60);
    setScore(null);
    setRecordedChunks([]);
    setCameraError(null);
    setShowViolationWarning(false);
    setLastViolation(null);
  };

  const answeredCount = Object.keys(answers).length + Object.keys(openAnswers).length;
  const unansweredCount = allQuestions.length - answeredCount;

  // Loading state
  if (isLoading) {
    return (
      <div className={styles.examPage}>
        <Header role="candidate" />
        <main className={styles.mainContent}>
          <div className={styles.introContainer}>
            <div className={styles.introCard}>
              <h2>Loading exam questions...</h2>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className={styles.examPage}>
      <Header role="candidate" />
      
      <main className={styles.mainContent}>
        {/* Exam Introduction */}
        {examState === 'intro' && (
          <div className={styles.introContainer}>
            <div className={styles.introCard}>
              <div className={styles.introIcon}>
                <FaQuestionCircle />
              </div>
              <h1 className={styles.examTitle}>{examConfig.title}</h1>
              <p className={styles.examDescription}>{examConfig.description}</p>
              
              {!questionsReady ? (
                <div className={styles.examStats}>
                  <p>Questions are being prepared. Please wait...</p>
                  <button className={styles.startButton} onClick={fetchQuestions}>
                    Refresh
                  </button>
                </div>
              ) : (
              <div className={styles.examStats}>
                <div className={styles.statItem}>
                  <FaClock className={styles.statIcon} />
                  <div className={styles.statInfo}>
                    <span className={styles.statValue}>{examConfig.duration} min</span>
                    <span className={styles.statLabel}>Duration</span>
                  </div>
                </div>
                <div className={styles.statItem}>
                  <FaQuestionCircle className={styles.statIcon} />
                  <div className={styles.statInfo}>
                    <span className={styles.statValue}>{allQuestions.length}</span>
                    <span className={styles.statLabel}>Questions</span>
                  </div>
                </div>
                <div className={styles.statItem}>
                  <FaCheckCircle className={styles.statIcon} />
                  <div className={styles.statInfo}>
                    <span className={styles.statValue}>{examConfig.passingScore}%</span>
                    <span className={styles.statLabel}>Passing Score</span>
                  </div>
                </div>
              </div>
              )}

              <div className={styles.examRules}>
                <h3>Before you begin:</h3>
                <ul>
                  <li>Ensure you have a stable internet connection</li>
                  <li>You cannot pause the exam once started</li>
                  <li>You can flag questions to review later</li>
                  <li>All questions must be attempted before submission</li>
                </ul>
              </div>

              {questionsReady && (
                <button className={styles.startButton} onClick={handleStartExam}>
                  Start Exam
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active Exam */}
        {examState === 'active' && (
          <div className={styles.examContainer}>
            {/* Violation Warning Toast */}
            {showViolationWarning && lastViolation && (
              <div className={styles.violationToast}>
                <FaExclamationTriangle />
                <span>
                  {lastViolation.type === 'tab_switch' && 'You switched to another tab. This has been recorded.'}
                  {lastViolation.type === 'window_blur' && 'You minimized or unfocused the window. This has been recorded.'}
                  {lastViolation.type === 'fullscreen_exit' && 'You exited fullscreen mode. Please return to fullscreen.'}
                  {lastViolation.type === 'right_click' && 'Right-click is disabled during the exam.'}
                  {lastViolation.type === 'blocked_shortcut' && 'This keyboard shortcut is disabled during the exam.'}
                </span>
                <span className={styles.warningCounter}>
                  Warning {warningCount}/{maxWarnings}
                </span>
              </div>
            )}

            {/* Fullscreen Reminder */}
            {!isFullscreen && isInterviewActive && (
              <div className={styles.fullscreenReminder}>
                <FaExclamationTriangle />
                <span>Please return to fullscreen mode to continue the exam</span>
                <button onClick={requestFullscreen}>
                  <FaExpand /> Enter Fullscreen
                </button>
              </div>
            )}

            {/* Max Warnings Banner */}
            {warningCount >= maxWarnings - 1 && warningCount < maxWarnings && (
              <div className={styles.maxWarningsBanner}>
                <FaExclamationTriangle />
                Final warning! One more violation will result in automatic submission.
              </div>
            )}

            {/* Proctoring Status Indicator */}
            <div className={styles.proctoringStatus}>
              <FaShieldAlt className={styles.shieldIcon} />
              <span>Proctored</span>
              {warningCount > 0 && (
                <span className={styles.warningBadge}>{warningCount} warning(s)</span>
              )}
            </div>

            {/* Camera Preview */}
            <div className={styles.cameraContainer}>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={styles.cameraPreview}
              />
              {isRecording && (
                <div className={styles.recordingIndicator}>
                  <span className={styles.recordingDot}></span>
                  REC
                </div>
              )}
              {cameraError && (
                <div className={styles.cameraError}>
                  {cameraError}
                </div>
              )}
            </div>

            {/* Timer and Progress Bar */}
            <div className={styles.examHeader}>
              <div className={styles.examInfo}>
                <h2 className={styles.examName}>{examConfig.title}</h2>
                <div className={styles.progressInfo}>
                  <span>{answeredCount} of {allQuestions.length} answered</span>
                </div>
              </div>
              <div className={`${styles.timer} ${timeRemaining < 300 ? styles.timerWarning : ''}`}>
                <FaClock />
                <span>{formatTime(timeRemaining)}</span>
              </div>
            </div>

            <div className={styles.examBody}>
              {/* Question Navigation Sidebar */}
              <aside className={styles.questionNav}>
                <h3 className={styles.navTitle}>Questions</h3>
                <div className={styles.questionGrid}>
                  {allQuestions.map((q, index) => {
                    const isAnswered = q.type === 'open' 
                      ? openAnswers[index] !== undefined 
                      : answers[index] !== undefined;
                    return (
                      <button
                        key={q.id || index}
                        className={`
                          ${styles.questionNavBtn}
                          ${currentQuestionIndex === index ? styles.current : ''}
                          ${isAnswered ? styles.answered : ''}
                          ${flaggedQuestions.has(index) ? styles.flaggedNav : ''}
                          ${q.type === 'open' ? styles.openQuestion : ''}
                        `}
                        onClick={() => handleGoToQuestion(index)}
                        title={q.type === 'open' ? 'Open question' : 'Multiple choice'}
                      >
                        {index + 1}
                        {flaggedQuestions.has(index) && <FaFlag className={styles.flagIcon} />}
                      </button>
                    );
                  })}
                </div>
                <div className={styles.navLegend}>
                  <div className={styles.legendItem}>
                    <span className={`${styles.legendDot} ${styles.answeredDot}`}></span>
                    <span>Answered</span>
                  </div>
                  <div className={styles.legendItem}>
                    <span className={`${styles.legendDot} ${styles.flaggedDot}`}></span>
                    <span>Flagged</span>
                  </div>
                  <div className={styles.legendItem}>
                    <span className={`${styles.legendDot} ${styles.currentDot}`}></span>
                    <span>Current</span>
                  </div>
                </div>
                <button 
                  className={styles.submitBtn}
                  onClick={() => setShowConfirmSubmit(true)}
                >
                  Submit Exam
                </button>
              </aside>

              {/* Question Display */}
              <div className={styles.questionArea}>
                {currentQuestion && (
                  <ExamQuestion
                    question={currentQuestion}
                    questionNumber={currentQuestionIndex + 1}
                    totalQuestions={allQuestions.length}
                    selectedAnswer={currentQuestion.type === 'open' 
                      ? openAnswers[currentQuestionIndex] 
                      : answers[currentQuestionIndex]}
                    onAnswerSelect={handleAnswerSelect}
                    isFlagged={flaggedQuestions.has(currentQuestionIndex)}
                    onToggleFlag={handleToggleFlag}
                    onNext={handleNext}
                    onPrevious={handlePrevious}
                    isFirst={currentQuestionIndex === 0}
                    isLast={currentQuestionIndex === allQuestions.length - 1}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Results Screen */}
        {examState === 'completed' && score && (
          <div className={styles.resultsContainer}>
            <div className={styles.resultsCard}>
              <div className={`${styles.resultIcon} ${score.passed ? styles.passed : styles.failed} ${score.disqualified ? styles.disqualified : ''}`}>
                {score.disqualified ? <FaExclamationTriangle /> : score.passed ? <FaTrophy /> : <FaQuestionCircle />}
              </div>
              <h1 className={styles.resultTitle}>
                {score.disqualified 
                  ? 'Exam Terminated' 
                  : score.passed 
                    ? 'Congratulations!' 
                    : 'Keep Practicing!'}
              </h1>
              <p className={styles.resultSubtitle}>
                {score.disqualified 
                  ? "Your exam was terminated due to multiple proctoring violations."
                  : score.passed 
                    ? "You've successfully passed the assessment." 
                    : "You didn't pass this time, but you can try again."}
              </p>

              {/* Show violations summary if any */}
              {score.violations && score.violations.total > 0 && (
                <div className={styles.violationsSummary}>
                  <h3><FaShieldAlt /> Proctoring Report</h3>
                  <p>{score.violations.total} violation(s) detected during the exam</p>
                  <ul>
                    {score.violations.byType?.tab_switch && (
                      <li>Tab switches: {score.violations.byType.tab_switch}</li>
                    )}
                    {score.violations.byType?.window_blur && (
                      <li>Window unfocus: {score.violations.byType.window_blur}</li>
                    )}
                    {score.violations.byType?.fullscreen_exit && (
                      <li>Fullscreen exits: {score.violations.byType.fullscreen_exit}</li>
                    )}
                  </ul>
                </div>
              )}

              <div className={styles.scoreCircle}>
                <svg viewBox="0 0 100 100" className={styles.scoreRing}>
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    className={styles.scoreTrack}
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    className={`${styles.scoreFill} ${score.passed ? styles.passedFill : styles.failedFill}`}
                    style={{
                      strokeDasharray: `${score.percentage * 2.83} 283`
                    }}
                  />
                </svg>
                <div className={styles.scoreText}>
                  <span className={styles.scorePercentage}>{score.percentage}%</span>
                  <span className={styles.scoreLabel}>Score</span>
                </div>
              </div>

              <div className={styles.resultStats}>
                <div className={styles.resultStat}>
                  <span className={styles.resultStatValue}>{score.correct}</span>
                  <span className={styles.resultStatLabel}>Correct</span>
                </div>
                <div className={styles.resultStatDivider}></div>
                <div className={styles.resultStat}>
                  <span className={styles.resultStatValue}>{score.total - score.correct}</span>
                  <span className={styles.resultStatLabel}>Incorrect</span>
                </div>
                <div className={styles.resultStatDivider}></div>
                <div className={styles.resultStat}>
                  <span className={styles.resultStatValue}>{score.total}</span>
                  <span className={styles.resultStatLabel}>Total</span>
                </div>
              </div>

              <div className={styles.resultActions}>
                <button className={styles.retakeBtn} onClick={handleRetakeExam}>
                  <FaRedo />
                  <span>Retake Exam</span>
                </button>
                {recordedChunks.length > 0 && (
                  <button className={styles.downloadBtn} onClick={downloadRecording}>
                    <FaDownload />
                    <span>Download Recording</span>
                  </button>
                )}
                <Link to="/" className={styles.homeBtn}>
                  <FaHome />
                  <span>Back to Home</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Submit Confirmation Modal */}
        {showConfirmSubmit && (
          <div className={styles.modalOverlay} onClick={() => setShowConfirmSubmit(false)}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
              <h2 className={styles.modalTitle}>Submit Exam?</h2>
              <div className={styles.modalContent}>
                <p>Are you sure you want to submit your exam?</p>
                <div className={styles.modalStats}>
                  <div className={styles.modalStat}>
                    <FaCheckCircle className={styles.modalStatIcon} />
                    <span>{answeredCount} Answered</span>
                  </div>
                  {unansweredCount > 0 && (
                    <div className={`${styles.modalStat} ${styles.warning}`}>
                      <FaQuestionCircle className={styles.modalStatIcon} />
                      <span>{unansweredCount} Unanswered</span>
                    </div>
                  )}
                  {flaggedQuestions.size > 0 && (
                    <div className={`${styles.modalStat} ${styles.flaggedStat}`}>
                      <FaFlag className={styles.modalStatIcon} />
                      <span>{flaggedQuestions.size} Flagged</span>
                    </div>
                  )}
                </div>
              </div>
              <div className={styles.modalActions}>
                <button 
                  className={styles.modalCancelBtn}
                  onClick={() => setShowConfirmSubmit(false)}
                >
                  Continue Exam
                </button>
                <button 
                  className={styles.modalConfirmBtn}
                  onClick={handleSubmitExam}
                >
                  Submit Now
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      
      {examState !== 'active' && <Footer />}
    </div>
  );
}