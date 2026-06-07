import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from './InterviewMain.module.css';

// Import custom hooks
import { 
  useMediaDevices, 
  useAudioRecorder, 
  useCheatingPrevention, 
  useNetworkCheck 
} from './hooks';

// Import step components
import { 
  IntroductionStep, 
  EquipmentCheckStep, 
  PracticeStep, 
  InterviewStep 
} from './steps';

// Import API services and auth
import { submitInterviewEvaluation } from '../../services/InterviewService';
import useAuth from '../../hooks/useAuth';


export default function InterviewMain({ currentStep, onNextStep, onPrevStep }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth } = useAuth();
  
  // Get applicationId from route state
  const [applicationId] = useState(() => location.state?.applicationId || null);
  
  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  
  // Initialize all hooks
  const mediaDevices = useMediaDevices();
  const audioRecorder = useAudioRecorder();
  const cheatingPrevention = useCheatingPrevention();
  const networkCheck = useNetworkCheck();
  
  // Shared video ref for all steps
  const sharedVideoRef = useRef(null);
  
  // Cheating detection video recording refs
  const cheatingVideoRecorderRef = useRef(null);
  const cheatingVideoChunksRef = useRef([]);
  const [isCheatingVideoRecording, setIsCheatingVideoRecording] = useState(false);

  // Initialize media on component mount
  useEffect(() => {
    // Initialize media when entering equipment check or later steps
    if (currentStep >= 1 && mediaDevices.cameraStatus === 'pending') {
      mediaDevices.initializeMedia();
    }
    
    // Initialize network check
    if (currentStep >= 1 && networkCheck.status === 'pending') {
      networkCheck.checkSpeed();
    }
  }, [currentStep, mediaDevices, networkCheck]);

  // Attach video ref when media is ready
  useEffect(() => {
    if (sharedVideoRef.current && mediaDevices.streamRef.current) {
      sharedVideoRef.current.srcObject = mediaDevices.streamRef.current;
    }
  }, [mediaDevices.streamRef, currentStep]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mediaDevices.stopMedia();
      audioRecorder.cleanup();
      cheatingPrevention.stopProtection();
      stopCheatingVideoRecording();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

 
  const startCheatingVideoRecording = useCallback(() => {
    const stream = mediaDevices.streamRef.current;
    if (!stream) {
      console.warn('No media stream available for cheating video recording');
      return;
    }

    try {
      cheatingVideoChunksRef.current = [];
      
      // Check for supported mimeType with fallbacks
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

      const mediaRecorder = new MediaRecorder(stream, options);
      cheatingVideoRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          cheatingVideoChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(1000); // Collect data every second
      setIsCheatingVideoRecording(true);
    } catch (error) {
      console.error('Failed to start cheating video recording:', error);
    }
  }, [mediaDevices.streamRef]);

 
  const stopCheatingVideoRecording = useCallback(() => {
    return new Promise((resolve) => {
      if (cheatingVideoRecorderRef.current && cheatingVideoRecorderRef.current.state !== 'inactive') {
        cheatingVideoRecorderRef.current.onstop = () => {
          const blob = new Blob(cheatingVideoChunksRef.current, { type: 'video/webm' });
          setIsCheatingVideoRecording(false);
          cheatingVideoChunksRef.current = [];
          resolve(blob);
        };
        cheatingVideoRecorderRef.current.stop();
      } else {
        // Return whatever chunks we have
        const blob = new Blob(cheatingVideoChunksRef.current, { type: 'video/webm' });
        setIsCheatingVideoRecording(false);
        cheatingVideoChunksRef.current = [];
        resolve(blob);
      }
    });
  }, []);


  const handleInterviewStart = useCallback(() => {
    startCheatingVideoRecording();
  }, [startCheatingVideoRecording]);

  // Handle interview completion
  const handleInterviewComplete = useCallback(async () => {
    if (!applicationId) {
      console.error('No applicationId available for submission');
      setSubmitError('Missing application ID');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Stop cheating detection video recording and get the blob
      const cheatingVideoBlob = await stopCheatingVideoRecording();
      
      // Get audio recordings formatted for backend
      // Returns { audioFiles: Blob[], map: string[] }
      const { audioFiles, map } = audioRecorder.getRecordingsForSubmission();
      
      // Submit to backend
      await submitInterviewEvaluation(
        applicationId,
        cheatingVideoBlob,
        audioFiles,
        map,
        auth?.accessToken
      );
      
      // Prepare submission data for completion page
      const submissionData = {
        recordings: audioRecorder.getAllRecordings(),
        violations: cheatingPrevention.getViolationSummary(),
        completedAt: new Date().toISOString(),
        applicationId,
      };
      
      // Stop protection and cleanup
      cheatingPrevention.stopProtection();
      mediaDevices.stopMedia();
      
      // Navigate to completion page
      navigate('/', { 
        state: { submissionData, success: true } 
      });
    } catch (error) {
      console.error('Failed to submit interview:', error);
      setSubmitError(error.response?.data?.error || error.message || 'Failed to submit interview');
      setIsSubmitting(false);
    }
  }, [
    applicationId,
    auth?.accessToken,
    audioRecorder,
    cheatingPrevention,
    mediaDevices,
    navigate,
    stopCheatingVideoRecording
  ]);

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <IntroductionStep 
            onNext={onNextStep} 
          />
        );
        
      case 1:
        return (
          <EquipmentCheckStep
            onNext={onNextStep}
            onPrev={onPrevStep}
            // Media props
            cameraStatus={mediaDevices.cameraStatus}
            micStatus={mediaDevices.micStatus}
            audioLevel={mediaDevices.audioLevel}
            videoRef={sharedVideoRef}
            initializeMedia={mediaDevices.initializeMedia}
            // Network props
            networkStatus={networkCheck.status}
            downloadSpeed={networkCheck.downloadSpeed}
            uploadSpeed={networkCheck.uploadSpeed}
            checkNetwork={networkCheck.checkSpeed}
          />
        );
        
      case 2:
        return (
          <PracticeStep
            onNext={onNextStep}
            onPrev={onPrevStep}
            // Media props
            videoRef={sharedVideoRef}
          />
        );
        
      case 3:
        return (
          <InterviewStep
            onComplete={handleInterviewComplete}
            onInterviewStart={handleInterviewStart}
            // Media props
            videoRef={sharedVideoRef}
            streamRef={mediaDevices.streamRef}
            // Recording props
            isRecording={audioRecorder.isRecording}
            recordingDuration={audioRecorder.recordingDuration}
            recordings={audioRecorder.recordings}
            startRecording={audioRecorder.startRecording}
            stopRecording={audioRecorder.stopRecording}
            deleteRecording={audioRecorder.deleteRecording}
            hasRecording={audioRecorder.hasRecording}
            // Cheating prevention props
            isFullscreen={cheatingPrevention.isFullscreen}
            warningCount={cheatingPrevention.warningCount}
            maxWarnings={cheatingPrevention.maxWarnings}
            violations={cheatingPrevention.violations}
            requestFullscreen={cheatingPrevention.requestFullscreen}
            startProtection={cheatingPrevention.startProtection}
            stopProtection={cheatingPrevention.stopProtection}
          />
        );
        
      default:
        return (
          <IntroductionStep 
            onNext={onNextStep} 
          />
        );
    }
  };

  return (
    <main className={styles.mainContent}>
      {/* Live camera indicator (visible during interview) */}
      {currentStep === 3 && cheatingPrevention.isInterviewActive && (
        <div className={styles.liveCameraIndicator}>
          <div className={styles.liveDot} />
          <span>Camera Active</span>
        </div>
      )}
      
      {/* Warning banner for exceeded violations */}
      {cheatingPrevention.hasExceededWarnings() && (
        <div className={styles.maxWarningsBanner}>
          Maximum violations exceeded. Your interview may be flagged for review.
        </div>
      )}
      
      {renderStep()}
    </main>
  );
}