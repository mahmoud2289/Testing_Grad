import { memo, useState, useCallback } from 'react';
import { 
  FaArrowLeft, FaArrowRight, FaCircle, FaStopCircle
} from 'react-icons/fa';
import { PRACTICE_QUESTIONS, INTERVIEW_TIPS } from '../constants';
import styles from '../InterviewMain.module.css';

/**
 * Practice Step Component
 * Allows users to practice answering questions before the actual interview
 */
function PracticeStep({
  onNext,
  onPrev,
  // Media props
  videoRef,
  // Recording props (optional for practice)
  onStartRecording,
  onStopRecording,
}) {
  // Practice state
  const [category, setCategory] = useState('behavioral');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isPracticing, setIsPracticing] = useState(false);
  const [practiceTime, setPracticeTime] = useState(0);

  const currentQuestion = PRACTICE_QUESTIONS[category][questionIndex];
  const totalQuestions = PRACTICE_QUESTIONS[category].length;

  // Handle category change
  const handleCategoryChange = useCallback((newCategory) => {
    setCategory(newCategory);
    setQuestionIndex(0);
    setIsPracticing(false);
    setPracticeTime(0);
  }, []);

  // Handle practice recording toggle
  const handleTogglePractice = useCallback(() => {
    if (isPracticing) {
      setIsPracticing(false);
      if (onStopRecording) onStopRecording();
    } else {
      setIsPracticing(true);
      setPracticeTime(0);
      if (onStartRecording) onStartRecording();
      
      // Start practice timer
      const timer = setInterval(() => {
        setPracticeTime(prev => {
          if (prev >= 120) {
            clearInterval(timer);
            setIsPracticing(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    }
  }, [isPracticing, onStartRecording, onStopRecording]);

  // Navigate questions
  const handlePrevQuestion = useCallback(() => {
    if (questionIndex > 0) {
      setQuestionIndex(prev => prev - 1);
      setIsPracticing(false);
      setPracticeTime(0);
    }
  }, [questionIndex]);

  const handleNextQuestion = useCallback(() => {
    if (questionIndex < totalQuestions - 1) {
      setQuestionIndex(prev => prev + 1);
      setIsPracticing(false);
      setPracticeTime(0);
    }
  }, [questionIndex, totalQuestions]);

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.practiceSection}>
      <div className={styles.practiceLayout}>
        {/* Main content area */}
        <div className={styles.practiceMain}>
          <div className={styles.practiceHeader}>
            <h1 className={styles.mainTitle}>Practice Mode</h1>
            <p className={styles.introDescription}>
              Get comfortable with the interview format. Practice answering common questions 
              to build your confidence before the actual interview.
            </p>
          </div>

          {/* Category tabs */}
          <div className={styles.categoryTabs}>
            {Object.keys(PRACTICE_QUESTIONS).map(cat => (
              <button
                key={cat}
                className={`${styles.categoryTab} ${category === cat ? styles.activeTab : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          {/* Video and question area */}
          <div className={styles.practiceContent}>
            <div className={styles.practiceVideoContainer}>
              <video 
                ref={videoRef}
                autoPlay 
                playsInline 
                muted 
                className={styles.practiceVideo}
              />
              
              {/* Recording indicator */}
              {isPracticing && (
                <div className={styles.practiceRecordingIndicator}>
                  <FaCircle className={styles.recordingDot} />
                  <span>{formatTime(practiceTime)} / 2:00</span>
                </div>
              )}
            </div>

            {/* Question card */}
            <div className={styles.practiceQuestionCard}>
              <div className={styles.questionNumber}>
                Question {questionIndex + 1} of {totalQuestions}
              </div>
              <p className={styles.practiceQuestion}>{currentQuestion}</p>
              
              <div className={styles.practiceControls}>
                <p className={styles.timeInfo}>
                  You have up to 2 minutes to respond (practice mode - not recorded)
                </p>
                <button 
                  className={`${styles.practiceRecordBtn} ${isPracticing ? styles.recording : ''}`}
                  onClick={handleTogglePractice}
                >
                  {isPracticing ? (
                    <>
                      <FaStopCircle />
                      <span>Stop Practice</span>
                    </>
                  ) : (
                    <>
                      <FaCircle />
                      <span>Start Practice</span>
                    </>
                  )}
                </button>
              </div>

              {/* Question navigation */}
              <div className={styles.questionNav}>
                <button 
                  className={styles.questionNavBtn}
                  onClick={handlePrevQuestion}
                  disabled={questionIndex === 0}
                >
                  <FaArrowLeft />
                  Previous
                </button>
                <button 
                  className={styles.questionNavBtn}
                  onClick={handleNextQuestion}
                  disabled={questionIndex === totalQuestions - 1}
                >
                  Next
                  <FaArrowRight />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tips sidebar */}
        <div className={styles.tipsSidebar}>
          <h3 className={styles.tipsTitle}>Tips for Success</h3>
          <ul className={styles.tipsList}>
            {INTERVIEW_TIPS.map((tip) => {
              const IconComponent = tip.icon;
              return (
                <li key={tip.id} className={styles.tipItem}>
                  <IconComponent className={styles.tipIcon} />
                  <span>{tip.text}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className={styles.navigationButtons}>
        <button className={styles.secondaryBtn} onClick={onPrev}>
          <FaArrowLeft />
          <span>Back</span>
        </button>
        <button className={styles.primaryBtn} onClick={onNext}>
          <span>Start Interview</span>
          <FaArrowRight />
        </button>
      </div>
    </div>
  );
}

export default memo(PracticeStep);
