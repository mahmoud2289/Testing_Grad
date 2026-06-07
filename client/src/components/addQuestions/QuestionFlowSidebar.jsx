import { FiPlus, FiMoreVertical } from "react-icons/fi";
import styles from "./QuestionFlowSidebar.module.css";
import { useLocation } from "react-router-dom";

export default function QuestionFlowSidebar({
  questions,
  activeQuestionId,
  totalPoints,
  onSelectQuestion,
  onAddQuestion,
  isAddTypeMenuOpen,
  onToggleAddTypeMenu,
  label
}) {
  const { pathname } = useLocation();
  const normalizedPath = pathname.toLowerCase();

  const isInterviewPage =
    normalizedPath.includes("add-interview-question") ||
    normalizedPath.includes("add-interview-questions") ||
    normalizedPath.includes("add-interivew-qeuestion") ||
    normalizedPath.includes("add-interivew-qeuestions") ||
    label === "Interview";

  return (
    <aside className={styles.sidebar}>
      <div className={styles.headerRow}>
        <h3>Question Flow</h3>
        <span>{totalPoints} Points Total</span>
      </div>

      <div className={styles.groupLabel}>Essay Questions</div>
      {questions
        .filter((question) => question.type === "essay")
        .map((question) => (
          <button
            key={question.id}
            type="button"
            className={`${styles.questionItem} ${activeQuestionId === question.id ? styles.active : ""}`}
            onClick={() => onSelectQuestion(question.id)}
          >
            <span className={styles.badge}>{question.id}</span>
            <div className={styles.questionText}>
              <strong>{question.title}</strong>
            </div>
            <FiMoreVertical />
          </button>
        ))}

      {!isInterviewPage && (
        <>
          <div className={styles.groupLabel}>Multiple Choice</div>
          {questions
            .filter((question) => question.type === "mcq")
            .map((question) => (
              <button
                key={question.id}
                type="button"
                className={`${styles.questionItem} ${activeQuestionId === question.id ? styles.active : ""}`}
                onClick={() => onSelectQuestion(question.id)}
              >
                <span className={styles.badge}>{question.id}</span>
                <div className={styles.questionText}>
                  <strong>{question.title}</strong>
                </div>
                <FiMoreVertical />
              </button>
            ))}
        </>
      )}

      <button type="button" className={styles.addButton} onClick={onToggleAddTypeMenu}>
        <FiPlus /> Add Another Question
      </button>

      {isAddTypeMenuOpen && (
        <div className={styles.typeChooser}>
          <button type="button" onClick={() => onAddQuestion("essay")}>
            + Add Essay Question
          </button>
          {!isInterviewPage && (
            <button type="button" onClick={() => onAddQuestion("mcq")}>
              + Add MCQ Question
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
