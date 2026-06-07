import { memo, useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  FaVideo, FaQuestionCircle, FaClock, FaPlay, FaCircle, 
  FaStopCircle, FaRedo, FaArrowRight, FaExclamationTriangle,
  FaCheckCircle, FaShieldAlt, FaVolumeUp, FaSpinner, FaPaperPlane
} from 'react-icons/fa';
import { 
  INTERVIEW_CONFIG,
  VIOLATION_MESSAGES 
} from '../constants';
import { getInterviewQuestions, InterviewAudioPlayer, generateInterviewPromptAudio } from '../../../services/InterviewService';
import InterviewAvatarPanel from '../avatar/InterviewAvatarPanel';
import useAvatarAudioMeter from '../avatar/useAvatarAudioMeter';
import useUnityAvatar from '../avatar/useUnityAvatar';
import useAuth from '../../../hooks/useAuth';
import styles from '../InterviewMain.module.css';

function InterviewStep({
  // Navigation
  onComplete,
  onInterviewStart,
  // Media props
  videoRef,
  streamRef,
  // Recording props
  isRecording,
  recordings,
  startRecording,
  stopRecording,
  deleteRecording,
  hasRecording,
  // Cheating prevention props
  isFullscreen,
  warningCount,
  maxWarnings,
  violations,
  requestFullscreen,
  startProtection,
  stopProtection,
}) {
  const location = useLocation();
  const { auth } = useAuth();
  const applicationId = location.state?.applicationId;

  // Interview questions state (fetched from backend)
  const [interviewQuestions, setInterviewQuestions] = useState([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [questionsError, setQuestionsError] = useState(null);
  const [promptText, setPromptText] = useState('');
  const [isGeneratingPromptAudio, setIsGeneratingPromptAudio] = useState(false);
  const [promptAudioError, setPromptAudioError] = useState(null);

  // Interview state
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(INTERVIEW_CONFIG.QUESTION_TIME_LIMIT);
  const [showWarning, setShowWarning] = useState(false);
  const [lastViolation, setLastViolation] = useState(null);

  // Audio player state
  const audioPlayerRef = useRef(new InterviewAudioPlayer());
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioPlayed, setAudioPlayed] = useState({}); // Track which questions have had audio played
  const [avatarStatus, setAvatarStatus] = useState('Idle');
  const [activeAudioElement, setActiveAudioElement] = useState(null);
  const unityPlaybackTimerRef = useRef(null);
  const pendingUnityAudioRef = useRef(null);
  const lastUnityAudioRef = useRef(null);
  const unityReadyFallbackTimerRef = useRef(null);
  const [htmlFallbackActive, setHtmlFallbackActive] = useState(false);
  const startAudioTriggeredRef = useRef(false);
  const prefetchTriggeredRef = useRef(false);

  const { unityIframeRef, unityReady, unityUrl, sendAudioToUnity } = useUnityAvatar(true);
  const unityAudioEnabled = true;
  const showUnityAvatar = true;
  const mouthOpen = useAvatarAudioMeter(activeAudioElement, interviewStarted && !unityAudioEnabled);

  const clearUnityPlaybackTimer = useCallback(() => {
    if (unityPlaybackTimerRef.current) {
      clearTimeout(unityPlaybackTimerRef.current);
      unityPlaybackTimerRef.current = null;
    }
  }, []);

  const clearUnityReadyFallbackTimer = useCallback(() => {
    if (unityReadyFallbackTimerRef.current) {
      clearTimeout(unityReadyFallbackTimerRef.current);
      unityReadyFallbackTimerRef.current = null;
    }
  }, []);

  const playWithUnityAudio = useCallback(async (audioUrl, options = {}) => {
    const { force = false, allowHtmlFallback = true } = options;
    if (!audioUrl) return;

    if (!unityAudioEnabled) {
      setHtmlFallbackActive(true);
      await audioPlayerRef.current.play(audioUrl);
      return;
    }

    if (!unityReady) {
      pendingUnityAudioRef.current = audioUrl;
      setAvatarStatus('Loading Avatar');
      clearUnityReadyFallbackTimer();
      if (allowHtmlFallback) {
        unityReadyFallbackTimerRef.current = setTimeout(async () => {
          if (!unityReady && pendingUnityAudioRef.current === audioUrl) {
            pendingUnityAudioRef.current = null;
            setHtmlFallbackActive(true);
            setAvatarStatus('Unity Unavailable');
            await audioPlayerRef.current.play(audioUrl);
          }
        }, 6000);
      }
      return;
    }

    if (isPlayingAudio && !force) {
      return;
    }

    if (lastUnityAudioRef.current === audioUrl && !force) {
      return;
    }

    const sent = sendAudioToUnity(audioUrl);
    if (!sent) {
      setHtmlFallbackActive(true);
      setAvatarStatus('Unity Unavailable');
      await audioPlayerRef.current.play(audioUrl);
      return;
    }

    audioPlayerRef.current.stop();

    clearUnityPlaybackTimer();
    clearUnityReadyFallbackTimer();
    setHtmlFallbackActive(false);
    setIsPlayingAudio(true);
    setAvatarStatus('Unity Playing');
    lastUnityAudioRef.current = audioUrl;

    await new Promise((resolve) => {
      const probe = new Audio();
      probe.crossOrigin = 'anonymous';
      probe.preload = 'metadata';
      probe.src = audioUrl;
      const fallbackDurationMs = 12000;
      let resolved = false;
      let failSafeTimer = null;

      const finishPlayback = () => {
        if (resolved) return;
        resolved = true;
        setIsPlayingAudio(false);
        setAvatarStatus(unityReady ? 'Unity Ready' : 'Idle');
        resolve();
      };

      const cleanup = () => {
        probe.onloadedmetadata = null;
        probe.onerror = null;
        if (failSafeTimer) {
          clearTimeout(failSafeTimer);
          failSafeTimer = null;
        }
      };

      probe.onloadedmetadata = () => {
        if (failSafeTimer) {
          clearTimeout(failSafeTimer);
          failSafeTimer = null;
        }
        const durationMs = Number.isFinite(probe.duration)
          ? Math.max(1000, Math.round(probe.duration * 1000))
          : 8000;

        unityPlaybackTimerRef.current = setTimeout(() => {
          finishPlayback();
        }, durationMs);

        cleanup();
      };

      probe.onerror = () => {
        unityPlaybackTimerRef.current = setTimeout(() => {
          finishPlayback();
        }, fallbackDurationMs);
        cleanup();
      };

      failSafeTimer = setTimeout(() => {
        finishPlayback();
      }, fallbackDurationMs);

      probe.load();
    });
  }, [audioPlayerRef, clearUnityPlaybackTimer, clearUnityReadyFallbackTimer, isPlayingAudio, sendAudioToUnity, unityAudioEnabled, unityReady]);

  useEffect(() => {
    if (!unityReady || !unityAudioEnabled) return;
    if (!pendingUnityAudioRef.current) return;
    if (htmlFallbackActive || audioPlayerRef.current.getIsPlaying()) {
      pendingUnityAudioRef.current = null;
      return;
    }

    const queued = pendingUnityAudioRef.current;
    pendingUnityAudioRef.current = null;
    clearUnityReadyFallbackTimer();
    playWithUnityAudio(queued, true);
  }, [clearUnityReadyFallbackTimer, htmlFallbackActive, playWithUnityAudio, unityAudioEnabled, unityReady]);

  const currentQuestion = interviewQuestions[currentQuestionIndex];
  const totalQuestions = interviewQuestions.length;
  const questionHasRecording = hasRecording(currentQuestionIndex);
  const currentAudioPlayed = audioPlayed[currentQuestionIndex];

  // Cleanup audio player on unmount
  useEffect(() => {
    const audioPlayer = audioPlayerRef.current;
    return () => {
      clearUnityPlaybackTimer();
      clearUnityReadyFallbackTimer();
      pendingUnityAudioRef.current = null;
      lastUnityAudioRef.current = null;
      audioPlayer.cleanup();
    };
  }, [clearUnityPlaybackTimer, clearUnityReadyFallbackTimer]);

  // Set up audio player callbacks
  useEffect(() => {
    const audioPlayer = audioPlayerRef.current;

    audioPlayer.onPlayStart = () => {
      setIsPlayingAudio(true);
      if (unityReady && unityAudioEnabled) {
        setAvatarStatus('Unity Playing');
      } else {
        setAvatarStatus('Talking');
      }
    };

    audioPlayer.onPlayEnd = () => {
      setIsPlayingAudio(false);
      setAvatarStatus(unityReady ? 'Unity Ready' : 'Idle');
      setHtmlFallbackActive(false);
    };

    audioPlayer.onError = (error) => {
      setIsPlayingAudio(false);
      setAvatarStatus('Audio Error');
      console.error('Audio playback error:', error);
    };

    audioPlayer.onAudioElement = (audioElement) => {
      if (audioElement) {
        const shouldMute = unityAudioEnabled && unityReady && !htmlFallbackActive;
        audioElement.muted = shouldMute;
        audioElement.volume = shouldMute ? 0 : 1;
      }

      setActiveAudioElement(audioElement || null);
    };

    return () => {
      audioPlayer.onPlayStart = null;
      audioPlayer.onPlayEnd = null;
      audioPlayer.onError = null;
      audioPlayer.onAudioElement = null;
    };
  }, [htmlFallbackActive, sendAudioToUnity, unityAudioEnabled, unityReady]);

  useEffect(() => {
    if (!interviewStarted) {
      setAvatarStatus('Idle');
      return;
    }

    if (!isPlayingAudio) {
      setAvatarStatus(unityReady ? 'Unity Ready' : 'Idle');
    }
  }, [interviewStarted, isPlayingAudio, unityReady]);

  // Fetch interview questions from backend
  const fetchInterviewQuestions = useCallback(async () => {
    
    if (!applicationId || !auth?.accessToken) {
      setQuestionsError('Missing application ID or authentication');
      return false;
    }

    setIsLoadingQuestions(true);
    setQuestionsError(null);

    try {
      const response = await getInterviewQuestions(applicationId, auth.accessToken);
      
      // Access the nested questions array
      const questionsData = response.interviewQuestions?.questions;
      
      if (questionsData && questionsData.length > 0) {
        // Map the response to include both audioUrl and question text
        const questions = questionsData.map((q, index) => {
          return {
            id: q._id || index,
            text: q.question,
            audioUrl: q.audioUrl,
            skill: q.skill,
            category: 'interview',
            timeLimit: INTERVIEW_CONFIG.QUESTION_TIME_LIMIT,
          };
        });
        setInterviewQuestions(questions);
        return true;
      } else {
        setQuestionsError('No interview questions available');
        return false;
      }
    } catch {
      console.error('Failed to load interview questions');
      return false;
    } finally {
      setIsLoadingQuestions(false);
    }
  }, [applicationId, auth?.accessToken]);

  useEffect(() => {
    if (!applicationId || !auth?.accessToken) return;
    if (interviewQuestions.length > 0 || isLoadingQuestions) return;
    if (prefetchTriggeredRef.current) return;

    prefetchTriggeredRef.current = true;
    fetchInterviewQuestions();
  }, [applicationId, auth?.accessToken, fetchInterviewQuestions, interviewQuestions.length, isLoadingQuestions]);

  // Play audio for current question
  const playCurrentQuestionAudio = useCallback(async () => {
    if (!currentQuestion?.audioUrl) {
      console.warn('No audio URL for current question');
      // Mark as played even if no audio
      setAudioPlayed(prev => ({ ...prev, [currentQuestionIndex]: true }));
      return;
    }

    try {
      await playWithUnityAudio(currentQuestion.audioUrl, { allowHtmlFallback: false });
      // Mark this question's audio as played
      setAudioPlayed(prev => ({ ...prev, [currentQuestionIndex]: true }));
    } catch (error) {
      console.error('Failed to play question audio:', error);
      // Mark as played even on error so user can proceed
      setAudioPlayed(prev => ({ ...prev, [currentQuestionIndex]: true }));
    }
  }, [currentQuestion, currentQuestionIndex, playWithUnityAudio]);

  // Replay audio for current question
  const replayQuestionAudio = useCallback(async () => {
    if (!currentQuestion?.audioUrl || isRecording) return;
    
    try {
      await playWithUnityAudio(currentQuestion.audioUrl, { force: true });
    } catch (error) {
      console.error('Failed to replay question audio:', error);
    }
  }, [currentQuestion, isRecording, playWithUnityAudio]);

  const handleGeneratePromptAudio = useCallback(async (event) => {
    event.preventDefault();

    const trimmedPrompt = promptText.trim();
    if (!trimmedPrompt || isGeneratingPromptAudio || isPlayingAudio) {
      return;
    }

    if (!auth?.accessToken) {
      setPromptAudioError('Missing authentication');
      return;
    }

    setIsGeneratingPromptAudio(true);
    setPromptAudioError(null);

    try {
      const response = await generateInterviewPromptAudio(trimmedPrompt, auth.accessToken, applicationId);
      await playWithUnityAudio(response.audioUrl);
      setPromptText('');
    } catch (error) {
      console.error('Failed to generate prompt audio:', error);
      setPromptAudioError(error.response?.data?.error || error.message || 'Failed to generate audio');
    } finally {
      setIsGeneratingPromptAudio(false);
    }
  }, [applicationId, auth?.accessToken, isGeneratingPromptAudio, isPlayingAudio, playWithUnityAudio, promptText]);

  // Ensure video stream is attached to video element
  useEffect(() => {
    if (videoRef?.current && streamRef?.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [videoRef, streamRef, interviewStarted]);

  // Timer countdown during recording
  useEffect(() => {
    let timer;
    if (interviewStarted && isRecording && timeRemaining > 0) {
      timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            stopRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [interviewStarted, isRecording, timeRemaining, stopRecording]);

  // Show warning when time is low
  useEffect(() => {
    if (timeRemaining <= INTERVIEW_CONFIG.TIME_WARNING_THRESHOLD && timeRemaining > 0 && isRecording) {
      setShowWarning(true);
    } else {
      setShowWarning(false);
    }
  }, [timeRemaining, isRecording]);

  // Track violations
  useEffect(() => {
    if (violations.length > 0) {
      const latest = violations[violations.length - 1];
      setLastViolation(latest);
      
      // Auto-hide after 5 seconds
      const timeout = setTimeout(() => {
        setLastViolation(null);
      }, 5000);
      
      return () => clearTimeout(timeout);
    }
  }, [violations]);

  // Start the interview - fetch questions first, then start
  const handleStartInterview = useCallback(async () => {
    // First, fetch the interview questions from backend
    const questionsLoaded = interviewQuestions.length > 0
      ? true
      : await fetchInterviewQuestions();
    if (!questionsLoaded) {
      // Questions failed to load, don't start interview
      return;
    }

    // Attempt to start protection (fullscreen, etc.)
    // Continue regardless of success - some browsers block fullscreen
    await startProtection();
    setInterviewStarted(true);
    setCurrentQuestionIndex(0);
    setTimeRemaining(INTERVIEW_CONFIG.QUESTION_TIME_LIMIT);
    
    // Start cheating detection video recording
    if (onInterviewStart) {
      onInterviewStart();
    }

    startAudioTriggeredRef.current = true;
    if (interviewQuestions[0]?.audioUrl) {
      playWithUnityAudio(interviewQuestions[0].audioUrl, { allowHtmlFallback: false });
      setAudioPlayed(prev => ({ ...prev, 0: true }));
    }
  }, [startProtection, onInterviewStart, fetchInterviewQuestions, interviewQuestions, playWithUnityAudio]);

  // Auto-play audio when interview starts and questions are loaded
  useEffect(() => {
    if (
      interviewStarted
      && interviewQuestions.length > 0
      && !audioPlayed[0]
      && !startAudioTriggeredRef.current
    ) {
      playCurrentQuestionAudio();
    }
  }, [interviewStarted, interviewQuestions, audioPlayed, playCurrentQuestionAudio]);

  // Start recording for current question
  const handleStartRecording = useCallback(() => {
    const stream = streamRef?.current;
    if (stream && currentQuestion) {
      // Pass the question's actual ID along with the index
      startRecording(
        stream, 
        currentQuestionIndex, 
        INTERVIEW_CONFIG.QUESTION_TIME_LIMIT,
        currentQuestion.id  // Add the question ID
      );
    }
  }, [streamRef, startRecording, currentQuestionIndex, currentQuestion]);

  // Stop current recording
  const handleStopRecording = useCallback(() => {
    stopRecording();
  }, [stopRecording]);

  // Re-record current question
  const handleReRecord = useCallback(() => {
    deleteRecording(currentQuestionIndex);
    setTimeRemaining(INTERVIEW_CONFIG.QUESTION_TIME_LIMIT);
  }, [deleteRecording, currentQuestionIndex]);

  // Move to next question and play its audio
  const handleNextQuestion = useCallback(async () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      setTimeRemaining(INTERVIEW_CONFIG.QUESTION_TIME_LIMIT);
      
      // Play audio for next question if not already played
      if (!audioPlayed[nextIndex] && interviewQuestions[nextIndex]?.audioUrl) {
        try {
          await playWithUnityAudio(interviewQuestions[nextIndex].audioUrl);
          setAudioPlayed(prev => ({ ...prev, [nextIndex]: true }));
        } catch (error) {
          console.error('Failed to play next question audio:', error);
          setAudioPlayed(prev => ({ ...prev, [nextIndex]: true }));
        }
      }
    }
  }, [currentQuestionIndex, totalQuestions, audioPlayed, interviewQuestions, playWithUnityAudio]);

  // End interview
  const handleEndInterview = useCallback(() => {
    // Stop any playing audio
    audioPlayerRef.current.stop();
    stopProtection();
    onComplete(recordings, violations);
  }, [stopProtection, onComplete, recordings, violations]);

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress
  const getProgress = () => {
    if (totalQuestions === 0) return 0;
    const recordedCount = Object.keys(recordings).length;
    return (recordedCount / totalQuestions) * 100;
  };

  // Check if all questions are recorded
  const allQuestionsRecorded = totalQuestions > 0 && Object.keys(recordings).length === totalQuestions;

  return (
    <div className={styles.interviewSection}>
      <div className={`${styles.interviewIntro} ${interviewStarted ? styles.interviewIntroHidden : ''}`}>
        <div className={styles.interviewIcon}>
          <FaVideo />
        </div>
        <h1 className={styles.mainTitle}>Ready to Begin Your Interview?</h1>
        <p className={styles.introDescription}>
          You're about to start your AI interview. Take a deep breath and remember 
          to speak clearly. Your responses will be recorded and analyzed.
        </p>
        
        <div className={styles.interviewStats}>
          <div className={styles.stat}>
            <FaQuestionCircle />
            <span>AI Questions</span>
          </div>
          <div className={styles.stat}>
            <FaClock />
            <span>2 min/question</span>
          </div>
          <div className={styles.stat}>
            <FaShieldAlt />
            <span>Proctored Session</span>
          </div>
        </div>

        <div className={styles.interviewWarnings}>
          <h3><FaExclamationTriangle /> Important Guidelines</h3>
          <ul>
            <li>The interview will be conducted in fullscreen mode</li>
            <li>Switching tabs or minimizing will be recorded</li>
            <li>Your camera must remain on throughout</li>
            <li>Each question has a 2-minute time limit</li>
            <li>Listen to the audio question before recording your answer</li>
            <li>You can re-record answers before submitting</li>
          </ul>
        </div>

        {/* Error message */}
        {questionsError && (
          <div className={styles.errorMessage}>
            <FaExclamationTriangle />
            <span>{questionsError}</span>
          </div>
        )}

        <button 
          className={styles.startInterviewBtn}
          onClick={handleStartInterview}
          disabled={isLoadingQuestions}
        >
          {isLoadingQuestions ? (
            <>
              <FaSpinner className={styles.spinner} />
              <span>Loading Questions...</span>
            </>
          ) : (
            <>
              <FaPlay />
              <span>Start Interview</span>
            </>
          )}
        </button>
      </div>

      <div className={`${styles.activeInterview} ${!interviewStarted ? styles.activeInterviewHidden : ''}`}>
        {/* Violation warning toast */}
        {lastViolation && (
          <div className={styles.violationToast}>
            <FaExclamationTriangle />
            <span>{VIOLATION_MESSAGES[lastViolation.type] || 'Violation detected'}</span>
            <span className={styles.warningCounter}>
              Warning {warningCount}/{maxWarnings}
            </span>
          </div>
        )}

        {/* Fullscreen reminder */}
        {!isFullscreen && interviewStarted && (
          <div className={styles.fullscreenReminder}>
            <FaExclamationTriangle />
            <span>Please return to fullscreen mode</span>
            <button onClick={requestFullscreen}>Enter Fullscreen</button>
          </div>
        )}

        {/* Header */}
        <div className={styles.interviewHeader}>
          <h1 className={styles.interviewTitle}>AI Interview</h1>
          <div className={styles.headerInfo}>
            <span className={styles.questionProgress}>
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </span>
            <span className={styles.recordedCount}>
              <FaCheckCircle /> {Object.keys(recordings).length} Recorded
            </span>
          </div>
        </div>

        {/* Main content grid */}
        <div className={styles.interviewGrid}>
          <div className={styles.interviewMediaColumn}>
            {/* Video area */}
            <div className={styles.videoArea}>
              <div className={styles.videoRecordingArea}>
                <video 
                  ref={videoRef}
                  autoPlay 
                  playsInline 
                  muted 
                  className={styles.interviewVideo}
                />
                
                {/* Timer overlay */}
                <div className={`${styles.timerOverlay} ${showWarning ? styles.warning : ''}`}>
                  <FaClock />
                  <span>{formatTime(timeRemaining)}</span>
                </div>
                
                {/* Recording indicator */}
                {isRecording && (
                  <div className={styles.recordingIndicator}>
                    <FaCircle className={styles.recordingDot} />
                    <span>REC</span>
                  </div>
                )}

                {/* Audio playing indicator */}
                {isPlayingAudio && (
                  <div className={styles.audioPlayingIndicator}>
                    <FaVolumeUp className={styles.audioIcon} />
                    <span>Playing Question...</span>
                  </div>
                )}

                {/* Recording status badge */}
                {questionHasRecording && !isRecording && (
                  <div className={styles.recordedBadge}>
                    <FaCheckCircle />
                    <span>Recorded</span>
                  </div>
                )}
              </div>
            </div>

            <InterviewAvatarPanel
              isActive={interviewStarted}
              unityIframeRef={unityIframeRef}
              unityReady={unityReady}
              unitySrc={unityUrl}
              showUnity={showUnityAvatar}
              status={avatarStatus}
              isTalking={isPlayingAudio}
              mouthOpen={mouthOpen}
            />
          </div>

          {/* Question panel */}
          <div className={styles.questionPanel}>
              <form className={styles.promptComposer} onSubmit={handleGeneratePromptAudio}>
                <div className={styles.promptComposerHeader}>
                  <span className={styles.promptComposerLabel}>Avatar Audio Preview</span>
                  <span className={styles.promptComposerHint}>Send a line of text to the backend and play the generated clip.</span>
                </div>

                <textarea
                  className={styles.promptTextarea}
                  value={promptText}
                  onChange={(event) => setPromptText(event.target.value)}
                  placeholder="Type what Eric should say..."
                  rows={3}
                  disabled={isGeneratingPromptAudio || isRecording || isPlayingAudio}
                />

                {promptAudioError && (
                  <div className={styles.promptError}>{promptAudioError}</div>
                )}

                <div className={styles.promptActions}>
                  <button
                    type="submit"
                    className={styles.promptPlayBtn}
                    disabled={!promptText.trim() || isGeneratingPromptAudio || isRecording || isPlayingAudio}
                  >
                    {isGeneratingPromptAudio ? (
                      <>
                        <FaSpinner className={styles.spinner} />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <FaPaperPlane />
                        <span>Generate & Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className={styles.promptResetBtn}
                    onClick={() => {
                      setPromptText('');
                      setPromptAudioError(null);
                    }}
                    disabled={isGeneratingPromptAudio || isRecording}
                  >
                    Clear
                  </button>
                </div>
              </form>

            <div className={styles.questionContent}>
              <span className={styles.questionLabel}>
                Question {currentQuestionIndex + 1}
              </span>
              <h2 className={styles.interviewQuestion}>
                {currentQuestion?.text || 'Loading question...'}
              </h2>
              
              {/* Replay audio button */}
              {currentQuestion?.audioUrl && !isRecording && (
                <button 
                  className={styles.replayAudioBtn}
                  onClick={replayQuestionAudio}
                  disabled={isPlayingAudio}
                  title="Replay Question Audio"
                >
                  <FaVolumeUp />
                  <span>{isPlayingAudio ? 'Playing...' : 'Replay Question'}</span>
                </button>
              )}
            </div>

            {/* Recording controls */}
            <div className={styles.recordControls}>
              {/* Show waiting message while audio is playing */}
              {isPlayingAudio ? (
                <div className={styles.audioPlayingMessage}>
                  <FaVolumeUp className={styles.pulsingIcon} />
                  <span>Listen to the question...</span>
                </div>
              ) : !isRecording && !questionHasRecording ? (
                <button 
                  className={styles.recordActionBtn} 
                  onClick={handleStartRecording}
                  title="Start Recording"
                  disabled={!currentAudioPlayed}
                >
                  <FaCircle />
                  <span>{currentAudioPlayed ? 'Start Recording' : 'Wait for question...'}</span>
                </button>
              ) : isRecording ? (
                <button 
                  className={styles.stopActionBtn} 
                  onClick={handleStopRecording}
                  title="Stop Recording"
                >
                  <FaStopCircle />
                  <span>Stop Recording ({formatTime(timeRemaining)})</span>
                </button>
              ) : (
                <div className={styles.recordedActions}>
                  <button 
                    className={styles.reRecordBtn} 
                    onClick={handleReRecord}
                    title="Re-record Answer"
                    disabled={isPlayingAudio}
                  >
                    <FaRedo />
                    <span>Re-record</span>
                  </button>
                  {currentQuestionIndex < totalQuestions - 1 ? (
                    <button 
                      className={styles.nextQuestionBtn} 
                      onClick={handleNextQuestion}
                      disabled={isPlayingAudio}
                    >
                      <span>Next Question</span>
                      <FaArrowRight />
                    </button>
                  ) : (
                    <button 
                      className={styles.submitBtn} 
                      onClick={handleEndInterview}
                      disabled={!allQuestionsRecorded || isPlayingAudio}
                    >
                      <FaCheckCircle />
                      <span>Submit Interview</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Question progress dots */}
            <div className={styles.questionDots}>
              {interviewQuestions.map((_, idx) => (
                <div 
                  key={idx}
                  className={`${styles.questionDot} 
                    ${idx === currentQuestionIndex ? styles.current : ''} 
                    ${hasRecording(idx) ? styles.recorded : ''}
                    ${audioPlayed[idx] ? styles.audioPlayed : ''}`}
                  onClick={async () => {
                    if (!isRecording && !isPlayingAudio) {
                      setCurrentQuestionIndex(idx);
                      setTimeRemaining(INTERVIEW_CONFIG.QUESTION_TIME_LIMIT);
                      
                      // Play audio for the selected question if not already played
                      if (!audioPlayed[idx] && interviewQuestions[idx]?.audioUrl) {
                        try {
                          await playWithUnityAudio(interviewQuestions[idx].audioUrl, { force: true });
                          setAudioPlayed(prev => ({ ...prev, [idx]: true }));
                        } catch (error) {
                          console.error('Failed to play question audio:', error);
                          setAudioPlayed(prev => ({ ...prev, [idx]: true }));
                        }
                      }
                    }
                  }}
                  title={`Question ${idx + 1}${hasRecording(idx) ? ' (Recorded)' : ''}${audioPlayed[idx] ? '' : ' (Not listened)'}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className={styles.interviewProgress}>
          <div 
            className={styles.interviewProgressFill}
            style={{ width: `${getProgress()}%` }}
          />
        </div>

        {/* Footer */}
        <div className={styles.interviewFooter}>
          <div className={styles.footerInfo}>
            <span>
              <FaShieldAlt /> Proctored Session
              {warningCount > 0 && ` • ${warningCount} warning(s)`}
            </span>
          </div>
          <button 
            className={styles.endInterviewBtn}
            onClick={handleEndInterview}
          >
            {allQuestionsRecorded ? 'Submit Interview' : 'End Interview Early'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(InterviewStep);
