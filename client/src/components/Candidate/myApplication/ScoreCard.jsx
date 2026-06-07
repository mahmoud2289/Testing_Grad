import styles from "./ScoreCard.module.css";
import { FaClipboardList, FaUserTie, FaCheckCircle } from "react-icons/fa";

/**
 * ScoreCard - Reusable component for displaying assessment scores
 * 
 * @param {string} type - "quiz" or "interview"
 * @param {object} scores - The scores object containing the assessment data
 */
export default function ScoreCard({ type = "quiz", scores }) {
    const isQuiz = type === "quiz";
    
    const config = isQuiz ? {
        icon: <FaClipboardList />,
        title: "Your Assessment Scores",
        scoreItems: [
            { label: "MCQ Score", value: scores?.totalMcqScore },
            { label: "Open Ended Score", value: scores?.totalOpenScore },
            { label: "Total Assessment Score", value: scores?.totalQuizScore, isTotal: true }
        ]
    } : {
        icon: <FaUserTie />,
        title: "Your Interview Scores",
        scoreItems: [
            { label: "Communication Score", value: scores?.communicationScore },
            { label: "Technical Score", value: scores?.technicalScore },
            { label: "Total Interview Score", value: scores?.totalScore, isTotal: true }
        ]
    };

    // Check if there are any scores to display
    const hasScores = config.scoreItems.some(item => item.value != null);

    if (!hasScores && !scores) {
        return null;
    }

    return (
        <div className={styles.scoresCard}>
            <div className={styles.scoresHeader}>
                <div className={styles.scoresIcon}>
                    {config.icon}
                </div>
                <h2 className={styles.scoresTitle}>{config.title}</h2>
            </div>
            <div className={styles.scoresGrid}>
                {config.scoreItems.map((item, index) => (
                    <div 
                        key={index} 
                        className={`${styles.scoreItem} ${item.isTotal ? styles.totalScore : ''}`}
                    >
                        <span className={styles.scoreLabel}>{item.label}</span>
                        <span className={styles.scoreValue}>
                            {item.value != null ? Math.trunc(item.value) : "N/A"}
                            {item.value != null && <span className={styles.scoreUnit}>pts</span>}
                        </span>
                    </div>
                ))}
            </div>
            {scores?.evaluationStatus && (
                <div className={styles.evaluationStatus}>
                    <FaCheckCircle className={styles.evaluationIcon} />
                    <span>Evaluation Status: {scores.evaluationStatus}</span>
                </div>
            )}
            {scores?.cheatingScore != null && (
                <div className={`${styles.evaluationStatus} ${scores.cheatingScore > 25 ? styles.warning : ''}`}>
                    <span>Integrity Score: {100 - Math.trunc(scores.cheatingScore)}%</span>
                </div>
            )}
        </div>
    );
}

// Convenience exports for specific use cases
export function QuizScoreCard({ scores }) {
    return <ScoreCard type="quiz" scores={scores} />;
}

export function InterviewScoreCard({ scores }) {
    return <ScoreCard type="interview" scores={scores} />;
}
