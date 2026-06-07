import styles from "./McqQuestionEditor.module.css";

const OPTION_KEYS = ["A", "B", "C", "D"];

export default function McqQuestionEditor({ question, onChange, onSave, onDiscard, isSaving = false }) {
  const options = question.options || { A: "", B: "", C: "", D: "" };
  const selectedAnswer = question.answer || "A";

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <h2>Question Editor</h2>
          <p>Design your multiple choice questions with precision.</p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.discardBtn} onClick={onDiscard} disabled={isSaving}>
            Discard
          </button>
          <button type="button" className={styles.saveBtn} onClick={onSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Questions"}
          </button>
        </div>
      </div>

      <div className={styles.section}>
        <p className={styles.sectionTitle}>Question Prompt</p>
        <textarea
          value={question.prompt || ""}
          onChange={(event) => onChange({ prompt: event.target.value })}
          className={styles.promptInput}
          placeholder="Enter your question text here..."
        />
      </div>

      <div className={styles.section}>
        <p className={styles.sectionTitle}>Answer Options</p>
        <div className={styles.optionsList}>
          {OPTION_KEYS.map((optionKey) => (
            <label key={optionKey} className={styles.optionRow}>
              <input
                type="radio"
                name={`correct-answer-${question.id}`}
                className={styles.radioInput}
                checked={selectedAnswer === optionKey}
                onChange={() => onChange({ answer: optionKey })}
              />
              <span className={styles.optionKey}>{optionKey}</span>
              <input
                value={options[optionKey] || ""}
                onChange={(event) =>
                  onChange({
                    options: {
                      ...options,
                      [optionKey]: event.target.value,
                    },
                  })
                }
                placeholder={`Enter option ${optionKey} content`}
              />
            </label>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <p className={styles.sectionTitle}>Correct Answer</p>
        <div className={styles.answerPicker}>
          {OPTION_KEYS.map((optionKey) => (
            <button
              key={optionKey}
              type="button"
              className={`${styles.answerChip} ${selectedAnswer === optionKey ? styles.answerChipActive : ""}`}
              onClick={() => onChange({ answer: optionKey })}
            >
              {optionKey}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.footerFields}>
        <label>
          <span>Difficulty Level</span>
          <select
            value={question.difficulty || "Medium"}
            onChange={(event) => onChange({ difficulty: event.target.value })}
          >
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </label>

        <label>
          <span>Point Value</span>
          <input
            type="number"
            min="1"
            value={question.pointValue || 10}
            onChange={(event) => onChange({ pointValue: Number(event.target.value || 1) })}
          />
        </label>
      </div>
    </section>
  );
}
