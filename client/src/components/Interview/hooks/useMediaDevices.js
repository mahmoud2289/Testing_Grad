import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Custom hook for managing camera and microphone access
 * Provides persistent media stream, audio level monitoring, and device status
 */
export function useMediaDevices() {
  // Device status states
  const [cameraStatus, setCameraStatus] = useState('pending'); // pending | checking | working | error
  const [micStatus, setMicStatus] = useState('pending');
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState(null);

  // Refs for media handling
  const streamRef = useRef(null);
  const videoRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  /**
   * Setup audio analyzer for real-time audio level visualization
   */
  const setupAudioAnalyzer = useCallback((stream) => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const microphone = audioContext.createMediaStreamSource(stream);

      microphone.connect(analyser);
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // Animation loop for audio level
      const updateAudioLevel = () => {
        if (!analyserRef.current) return;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);

        // Calculate RMS (root mean square) for more accurate level
        const sum = dataArray.reduce((acc, val) => acc + val * val, 0);
        const rms = Math.sqrt(sum / dataArray.length);
        const normalizedLevel = Math.min(100, (rms / 128) * 100);

        setAudioLevel(normalizedLevel);
        animationFrameRef.current = requestAnimationFrame(updateAudioLevel);
      };

      updateAudioLevel();
    } catch (err) {
      console.error('Audio analyzer setup error:', err);
    }
  }, []);

  /**
   * Initialize camera and microphone
   */
  const initializeMedia = useCallback(async () => {
    setCameraStatus('checking');
    setMicStatus('checking');
    setError(null);

    try {
      // Request media access with optimal constraints
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      streamRef.current = stream;

      // Attach to video element if available
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCameraStatus('working');
      setMicStatus('working');

      // Setup audio analyzer for visualizing audio levels
      setupAudioAnalyzer(stream);

      return stream;
    } catch (err) {
      console.error('Media access error:', err);
      setError(err.message);

      if (err.name === 'NotAllowedError') {
        setCameraStatus('error');
        setMicStatus('error');
        setError('Permission denied. Please allow camera and microphone access.');
      } else if (err.name === 'NotFoundError') {
        setCameraStatus('error');
        setMicStatus('error');
        setError('No camera or microphone found.');
      } else {
        setCameraStatus('error');
        setMicStatus('error');
      }

      return null;
    }
  }, [setupAudioAnalyzer]);

  /**
   * Attach video element ref for displaying camera feed
   */
  const attachVideoElement = useCallback((element) => {
    videoRef.current = element;
    if (element && streamRef.current) {
      element.srcObject = streamRef.current;
    }
  }, []);

  /**
   * Get the current media stream
   */
  const getStream = useCallback(() => streamRef.current, []);

  /**
   * Stop all media tracks and cleanup
   */
  const stopMedia = useCallback(() => {
    // Cancel animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Stop all tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Clear video element
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraStatus('pending');
    setMicStatus('pending');
    setAudioLevel(0);
  }, []);

  /**
   * Toggle camera on/off
   */
  const toggleCamera = useCallback((enabled) => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = enabled;
        setCameraStatus(enabled ? 'working' : 'disabled');
      }
    }
  }, []);

  /**
   * Toggle microphone on/off
   */
  const toggleMicrophone = useCallback((enabled) => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = enabled;
        setMicStatus(enabled ? 'working' : 'disabled');
      }
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMedia();
    };
  }, [stopMedia]);

  return {
    // Status
    cameraStatus,
    micStatus,
    audioLevel,
    error,
    // Refs
    videoRef,
    streamRef,
    // Methods
    initializeMedia,
    attachVideoElement,
    getStream,
    stopMedia,
    toggleCamera,
    toggleMicrophone
  };
}

export default useMediaDevices;
