import { createContext, useCallback, useMemo } from 'react';
import { useCheatingPrevention, useMediaDevices, useAudioRecorder, useNetworkCheck } from '../hooks';

/**
 * Interview Context
 * Provides centralized state management for the interview process
 */
const InterviewContext = createContext(null);

/**
 * Interview Provider Component
 * Wraps the interview components and provides shared state
 */
export function InterviewProvider({ children }) {
  // Initialize all hooks
  const mediaDevices = useMediaDevices();
  const audioRecorder = useAudioRecorder();
  const cheatingPrevention = useCheatingPrevention();
  const networkCheck = useNetworkCheck();

  // Set up violation callback
  cheatingPrevention.onViolation((violation, count) => {
    console.warn(`Interview violation detected:`, violation);
    console.warn(`Warning count: ${count}/${cheatingPrevention.maxWarnings}`);
  });

  // Cleanup function for when interview ends
  const cleanup = useCallback(() => {
    mediaDevices.stopMedia();
    audioRecorder.cleanup();
    cheatingPrevention.stopProtection();
  }, [mediaDevices, audioRecorder, cheatingPrevention]);

  // Prepare submission data
  const getSubmissionData = useCallback(() => {
    return {
      recordings: audioRecorder.getAllRecordings(),
      violations: cheatingPrevention.getViolationSummary(),
      timestamp: new Date().toISOString(),
    };
  }, [audioRecorder, cheatingPrevention]);

  // Check if ready to proceed
  const isEquipmentReady = useMemo(() => {
    return (
      mediaDevices.cameraStatus === 'working' &&
      mediaDevices.micStatus === 'working' &&
      (networkCheck.status === 'stable' || networkCheck.status === 'unstable')
    );
  }, [mediaDevices.cameraStatus, mediaDevices.micStatus, networkCheck.status]);

  // Context value
  const value = useMemo(() => ({
    // Media devices
    media: {
      cameraStatus: mediaDevices.cameraStatus,
      micStatus: mediaDevices.micStatus,
      audioLevel: mediaDevices.audioLevel,
      error: mediaDevices.error,
      videoRef: mediaDevices.videoRef,
      streamRef: mediaDevices.streamRef,
      initializeMedia: mediaDevices.initializeMedia,
      attachVideoElement: mediaDevices.attachVideoElement,
      getStream: mediaDevices.getStream,
      stopMedia: mediaDevices.stopMedia,
      toggleCamera: mediaDevices.toggleCamera,
      toggleMicrophone: mediaDevices.toggleMicrophone,
    },
    
    // Audio recording
    recording: {
      isRecording: audioRecorder.isRecording,
      recordingDuration: audioRecorder.recordingDuration,
      recordings: audioRecorder.recordings,
      error: audioRecorder.error,
      startRecording: audioRecorder.startRecording,
      stopRecording: audioRecorder.stopRecording,
      deleteRecording: audioRecorder.deleteRecording,
      hasRecording: audioRecorder.hasRecording,
      getRecording: audioRecorder.getRecording,
      getAllRecordings: audioRecorder.getAllRecordings,
    },
    
    // Cheating prevention
    proctoring: {
      isFullscreen: cheatingPrevention.isFullscreen,
      tabVisible: cheatingPrevention.tabVisible,
      windowFocused: cheatingPrevention.windowFocused,
      violations: cheatingPrevention.violations,
      warningCount: cheatingPrevention.warningCount,
      maxWarnings: cheatingPrevention.maxWarnings,
      isInterviewActive: cheatingPrevention.isInterviewActive,
      requestFullscreen: cheatingPrevention.requestFullscreen,
      exitFullscreen: cheatingPrevention.exitFullscreen,
      startProtection: cheatingPrevention.startProtection,
      stopProtection: cheatingPrevention.stopProtection,
      hasExceededWarnings: cheatingPrevention.hasExceededWarnings,
      getViolationSummary: cheatingPrevention.getViolationSummary,
    },
    
    // Network check
    network: {
      status: networkCheck.status,
      downloadSpeed: networkCheck.downloadSpeed,
      uploadSpeed: networkCheck.uploadSpeed,
      latency: networkCheck.latency,
      error: networkCheck.error,
      checkSpeed: networkCheck.checkSpeed,
      meetsRequirements: networkCheck.meetsRequirements,
    },
    
    // Utility functions
    isEquipmentReady,
    cleanup,
    getSubmissionData,
  }), [
    mediaDevices,
    audioRecorder,
    cheatingPrevention,
    networkCheck,
    isEquipmentReady,
    cleanup,
    getSubmissionData,
  ]);

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
}

export default InterviewContext;
