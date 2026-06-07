import { memo } from 'react';
import { FaPlay, FaArrowLeft, FaArrowRight, FaLightbulb } from 'react-icons/fa';
import styles from '../InterviewMain.module.css';

/**
 * Introduction Step Component
 * Welcome screen with overview of the AI interview process
 */
function IntroductionStep({ onNext }) {
  return (
    <div className={styles.introSection}>
      <div className={styles.introContent}>
        <h1 className={styles.mainTitle}>
          Welcome to Your <span className={styles.highlight}>AI Interview</span>
        </h1>
        <p className={styles.introDescription}>
          This setup process will ensure you have a smooth and successful interview experience. 
          Please follow the steps carefully.
        </p>
        
        <div className={styles.infoBox}>
          <div className={styles.infoIcon}>
            <FaLightbulb />
          </div>
          <div className={styles.infoContent}>
            <p>
              The <span className={styles.highlight}>AI Interview</span> is designed to help us 
              understand your skills and experience in a <strong>fair and unbiased</strong> way. 
              You'll be asked a series of questions and your responses will be recorded for evaluation.
            </p>
          </div>
        </div>

        <div className={styles.introChecklist}>
          <h3>Before we begin, please ensure:</h3>
          <ul>
            <li>You are in a quiet, well-lit environment</li>
            <li>Your camera and microphone are working</li>
            <li>You have a stable internet connection</li>
            <li>You won't be interrupted for the next 15-20 minutes</li>
          </ul>
        </div>

        <div className={styles.videoPreview}>
          <div className={styles.videoPlaceholder}>
            <div className={styles.playButton}>
              <FaPlay />
            </div>
            <p>Watch Introduction Video</p>
          </div>
        </div>
      </div>

      <div className={styles.navigationButtons}>
        <button className={styles.secondaryBtn} disabled>
          <FaArrowLeft />
          <span>Back</span>
        </button>
        <button className={styles.primaryBtn} onClick={onNext}>
          <span>Begin Setup</span>
          <FaArrowRight />
        </button>
      </div>
    </div>
  );
}

export default memo(IntroductionStep);
