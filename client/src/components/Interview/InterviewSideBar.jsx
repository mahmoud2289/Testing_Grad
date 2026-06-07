import { FaCheck, FaPlay, FaVideo, FaQuestionCircle, FaMicrophone } from 'react-icons/fa';
import styles from './Interview.module.css';

export default function InterviewSideBar({ currentStep, steps, onStepClick }) {
  const stepIcons = {
    introduction: FaPlay,
    equipment: FaMicrophone,
    practice: FaQuestionCircle,
    interview: FaVideo
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <h2 className={styles.sidebarTitle}>AI Interview Setup</h2>
      </div>
      
      <nav className={styles.stepNav}>
        {steps.map((step, index) => {
          const IconComponent = stepIcons[step.id] || FaPlay;
          const isActive = currentStep === index;
          const isCompleted = index < currentStep;
          const isClickable = index <= currentStep;
          
          return (
            <button
              key={step.id}
              className={`${styles.stepItem} ${isActive ? styles.active : ''} ${isCompleted ? styles.completed : ''}`}
              onClick={() => isClickable && onStepClick(index)}
              disabled={!isClickable}
            >
              <span className={styles.stepIndicator}>
                {isCompleted ? <FaCheck /> : <IconComponent />}
              </span>
              <span className={styles.stepLabel}>{step.title}</span>
              {isActive && <span className={styles.activeBar} />}
            </button>
          );
        })}
      </nav>
      
      <div className={styles.sidebarFooter}>
        <div className={styles.progressText}>
          Step {currentStep + 1} of {steps.length}
        </div>
        <div className={styles.progressBar}>
          <div 
            className={styles.progressFill}
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </aside>
  );
}