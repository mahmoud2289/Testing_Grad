import { memo, useEffect, useCallback } from 'react';
import { 
  FaMicrophone, FaVideo, FaWifi, FaCheck, FaTimes, 
  FaArrowLeft, FaArrowRight, FaRedo
} from 'react-icons/fa';
import styles from '../InterviewMain.module.css';

/**
 * Equipment Check Step Component
 * Verifies camera, microphone, and internet connection
 */
function EquipmentCheckStep({
  // Props from parent
  onNext,
  onPrev,
  // Media device props
  cameraStatus,
  micStatus,
  audioLevel,
  videoRef,
  initializeMedia,
  // Network props
  networkStatus,
  downloadSpeed,
  uploadSpeed,
  checkNetwork,
}) {
  // Initialize media on mount
  useEffect(() => {
    if (cameraStatus === 'pending') {
      initializeMedia();
    }
    if (networkStatus === 'pending') {
      checkNetwork();
    }
  }, [cameraStatus, networkStatus, initializeMedia, checkNetwork]);

  // Retry all checks
  const handleRetryAll = useCallback(() => {
    initializeMedia();
    checkNetwork();
  }, [initializeMedia, checkNetwork]);

  // Check if all equipment is ready
  const allReady = 
    cameraStatus === 'working' && 
    micStatus === 'working' && 
    (networkStatus === 'stable' || networkStatus === 'unstable');

  // Calculate progress
  const getProgress = () => {
    let completed = 0;
    if (micStatus === 'working') completed++;
    if (cameraStatus === 'working') completed++;
    if (networkStatus === 'stable' || networkStatus === 'unstable') completed++;
    return (completed / 3) * 100;
  };

  // Get status badge content
  const getStatusBadge = (status) => {
    switch (status) {
      case 'working':
      case 'stable':
        return { icon: <FaCheck />, text: 'Working', className: styles.success };
      case 'unstable':
        return { icon: <FaCheck />, text: 'Unstable', className: styles.warning };
      case 'error':
        return { icon: <FaTimes />, text: 'Error', className: styles.error };
      case 'checking':
        return { icon: null, text: 'Checking...', className: styles.checking };
      default:
        return { icon: null, text: 'Pending', className: styles.pending };
    }
  };

  // Render audio visualizer bars
  const renderAudioBars = () => {
    return [...Array(16)].map((_, i) => {
      // Create more dynamic visualization based on audio level
      const baseHeight = 15;
      const variableHeight = Math.random() * (audioLevel * 0.8);
      const height = micStatus === 'working' ? baseHeight + variableHeight : baseHeight;
      
      return (
        <div 
          key={i} 
          className={styles.audioBarItem}
          style={{ 
            height: `${Math.min(100, height)}%`,
            opacity: micStatus === 'working' ? 0.8 + (audioLevel / 500) : 0.3,
            animationDelay: `${i * 0.05}s`
          }}
        />
      );
    });
  };

  return (
    <div className={styles.equipmentSection}>
      <div className={styles.equipmentHeader}>
        <h1 className={styles.mainTitle}>Equipment Check</h1>
        <p className={styles.introDescription}>
          Let's make sure your camera, microphone, and internet connection are working properly.
          This ensures the best experience for your AI interview.
        </p>
      </div>

      {/* Progress indicator */}
      <div className={styles.progressHeader}>
        <span className={styles.stepIndicatorText}>
          {!allReady ? 'Checking your equipment...' : 'All systems ready!'}
        </span>
        <span className={styles.progressLabel}>{Math.round(getProgress())}% Complete</span>
      </div>
      <div className={styles.equipmentProgress}>
        <div 
          className={styles.equipmentProgressFill} 
          style={{ width: `${getProgress()}%` }} 
        />
      </div>

      <div className={styles.checkCards}>
        {/* Microphone Check Card */}
        <div className={`${styles.checkCard} ${micStatus === 'working' ? styles.success : ''}`}>
          <div className={styles.checkCardHeader}>
            <div className={styles.checkCardIcon}>
              <FaMicrophone />
            </div>
            <h3>Microphone Check</h3>
            <span className={`${styles.statusBadge} ${getStatusBadge(micStatus).className}`}>
              {getStatusBadge(micStatus).icon}
              {getStatusBadge(micStatus).text}
            </span>
          </div>
          <p className={styles.checkDescription}>
            Speak into your microphone to test it. The visualizer should respond to your voice.
          </p>
          <div className={styles.audioVisualizer}>
            {renderAudioBars()}
          </div>
          {micStatus === 'working' && (
            <div className={styles.checkSuccess}>
              Audio level: {Math.round(audioLevel)}%
            </div>
          )}
        </div>

        {/* Camera Check Card */}
        <div className={`${styles.checkCard} ${cameraStatus === 'working' ? styles.success : ''}`}>
          <div className={styles.checkCardHeader}>
            <div className={styles.checkCardIcon}>
              <FaVideo />
            </div>
            <h3>Camera Check</h3>
            <span className={`${styles.statusBadge} ${getStatusBadge(cameraStatus).className}`}>
              {getStatusBadge(cameraStatus).icon}
              {getStatusBadge(cameraStatus).text}
            </span>
          </div>
          <p className={styles.checkDescription}>
            Make sure you can see yourself clearly in the video feed below.
          </p>
          <div className={styles.cameraFeed}>
            <video 
              ref={videoRef}
              autoPlay 
              playsInline 
              muted 
              className={styles.feedVideo}
            />
            {cameraStatus !== 'working' && (
              <div className={styles.cameraOverlay}>
                {cameraStatus === 'checking' ? 'Accessing camera...' : 'Camera not available'}
              </div>
            )}
          </div>
        </div>

        {/* Internet Check Card */}
        <div className={`${styles.checkCard} ${networkStatus === 'stable' ? styles.success : ''}`}>
          <div className={styles.checkCardHeader}>
            <div className={styles.checkCardIcon}>
              <FaWifi />
            </div>
            <h3>Internet Connection</h3>
            <span className={`${styles.statusBadge} ${getStatusBadge(networkStatus).className}`}>
              {getStatusBadge(networkStatus).icon}
              {getStatusBadge(networkStatus).text}
            </span>
          </div>
          <p className={styles.checkDescription}>
            We've tested your internet connection. A stable connection ensures smooth video streaming.
          </p>
          <div className={styles.speedResults}>
            <div className={styles.speedCard}>
              <span className={styles.speedLabel}>Download</span>
              <span className={styles.speedValue}>
                {downloadSpeed || '--'} Mbps
              </span>
            </div>
            <div className={styles.speedCard}>
              <span className={styles.speedLabel}>Upload</span>
              <span className={styles.speedValue}>
                {uploadSpeed || '--'} Mbps
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Retry button */}
      {!allReady && (cameraStatus === 'error' || micStatus === 'error' || networkStatus === 'error') && (
        <div className={styles.retrySection}>
          <button className={styles.retryBtn} onClick={handleRetryAll}>
            <FaRedo />
            <span>Retry All Checks</span>
          </button>
        </div>
      )}

      <div className={styles.troubleshootLink}>
        <a href="#">Having trouble? Get help with troubleshooting</a>
      </div>

      <div className={styles.navigationButtons}>
        <button className={styles.secondaryBtn} onClick={onPrev}>
          <FaArrowLeft />
          <span>Back</span>
        </button>
        <button 
          className={styles.primaryBtn} 
          onClick={onNext}
          disabled={!allReady}
        >
          <span>Continue to Practice</span>
          <FaArrowRight />
        </button>
      </div>
    </div>
  );
}

export default memo(EquipmentCheckStep);
