import { useState } from 'react';
import styles from './ExamQuestion.module.css';
import { FaCheck, FaFlag, FaArrowRight, FaArrowLeft } from 'react-icons/fa';

export default function ExamQuestion({ 
  question, 
  questionNumber, 
  totalQuestions,
  selectedAnswer,
  onAnswerSelect,
  isFlagged,
  onToggleFlag,
  onNext,
  onPrevious,
  isFirst,
  isLast
}) {
  const [hoveredOption, setHoveredOption] = useState(null);

  return (
    <div className={styles.questionContainer}>
      {/* Question Header */}
      <div className={styles.questionHeader}>
        <div className={styles.questionNumber}>
          <span className={styles.currentQ}>Question {questionNumber}</span>
          <span className={styles.totalQ}>of {totalQuestions}</span>
        </div>
        <button 
          className={`${styles.flagButton} ${isFlagged ? styles.flagged : ''}`}
          onClick={onToggleFlag}
          title={isFlagged ? "Remove flag" : "Flag for review"}
        >
          <FaFlag />
          <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
        </button>
      </div>

      {/* Progress Indicator */}
      <div className={styles.progressBar}>
        <div 
          className={styles.progressFill} 
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>

      {/* Question Text */}
      <div className={styles.questionContent}>
        <h2 className={styles.questionText}>{question.text}</h2>
        
        {question.code && (
          <div className={styles.codeBlock}>
            <div className={styles.codeHeader}>
              <span className={styles.codeLanguage}>{question.language || 'Code'}</span>
            </div>
            <pre className={styles.code}>
              <code>{question.code}</code>
            </pre>
          </div>
        )}
      </div>

      {/* Answer Options - MCQ or Open-ended */}
      {question.type === 'open' ? (
        <div className={styles.openAnswerContainer}>
          <textarea
            className={styles.openAnswerInput}
            placeholder="Type your answer here..."
            value={selectedAnswer || ''}
            onChange={(e) => onAnswerSelect(e.target.value)}
            rows={6}
          />
        </div>
      ) : (
        <div className={styles.optionsContainer}>
          {question.options && question.options.map((option, index) => {
            const optionLetter = String.fromCharCode(65 + index);
            const isSelected = selectedAnswer === index;
            const isHovered = hoveredOption === index;
            
            return (
              <button
                key={index}
                className={`${styles.optionButton} ${isSelected ? styles.selected : ''} ${isHovered ? styles.hovered : ''}`}
                onClick={() => onAnswerSelect(index)}
                onMouseEnter={() => setHoveredOption(index)}
                onMouseLeave={() => setHoveredOption(null)}
              >
                <span className={styles.optionLetter}>
                  {isSelected ? <FaCheck /> : optionLetter}
                </span>
                <span className={styles.optionText}>{option}</span>
                <div className={styles.optionRipple} />
              </button>
            );
          })}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className={styles.navigationButtons}>
        <button 
          className={`${styles.navButton} ${styles.prevButton}`}
          onClick={onPrevious}
          disabled={isFirst}
        >
          <FaArrowLeft />
          <span>Previous</span>
        </button>
        
        <button 
          className={`${styles.navButton} ${styles.nextButton}`}
          onClick={onNext}
        >
          <span>{isLast ? 'Finish Exam' : 'Next'}</span>
          <FaArrowRight />
        </button>
      </div>
    </div>
  );
}