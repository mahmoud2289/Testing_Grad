import { useState, useEffect } from 'react';
import styles from './Interview.module.css';
import InterviewSideBar from '../components/Interview/InterviewSideBar';
import InterviewMain from '../components/Interview/InterviewMain';

const steps = [
  { id: 'introduction', title: 'Introduction' },
  { id: 'equipment', title: 'Equipment Check' },
  { id: 'practice', title: 'Practice Questions' },
  { id: 'interview', title: 'Start Interview' },
];

export default function Interview() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleStepClick = (index) => {
    if (index <= currentStep) {
      setCurrentStep(index);
    }
  };

  // Close sidebar on step change for mobile
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [currentStep]);

  return (
    <>
    <div className={styles.interviewPage}>
      {/* Mobile Header */}
      <header className={styles.mobileHeader}>
        <button 
          className={styles.menuBtn}
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        <h1 className={styles.mobileTitle}>AI Interview</h1>
        <div className={styles.stepBadge}>
          {currentStep + 1}/{steps.length}
        </div>
      </header>

      {/* Sidebar Overlay for Mobile */}
      {isMobileSidebarOpen && (
        <div 
          className={styles.sidebarOverlay}
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`${styles.sidebarWrapper} ${isMobileSidebarOpen ? styles.open : ''}`}>
        <InterviewSideBar 
          currentStep={currentStep}
          steps={steps}
          onStepClick={handleStepClick}
        />
      </div>

      {/* Main Content */}
      <InterviewMain
        currentStep={currentStep}
        onNextStep={handleNextStep}
        onPrevStep={handlePrevStep}
      />
    </div>
    </>
  );
}