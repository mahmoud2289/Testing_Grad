import styles from "../../../Pages/ViewRejectionReason.module.css";
import { FaExclamationCircle, FaArrowLeft, FaInfoCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { QuizScoreCard, InterviewScoreCard } from "./ScoreCard";

export default function ViewRejectionReasonMain({ quiz }) {
    const navigate = useNavigate();
    
    // Extract data from the API response structure
    const application = quiz?.application;
    let quizScores = application?.quiz;
    let interviewScores = application?.interview;
    const rejectionReason = application?.rejectionReason;
    const applicationStatus = application?.applicationStatus;
    return (
        <main className={styles.main}>
            <div className={styles.container}>
                {/* Header Section */}
                <div className={styles.header}>
                    <div className={styles.headerIcon}>
                        <FaExclamationCircle />
                    </div>
                    <h1 className={styles.title}>Application Review</h1>
                    <p className={styles.subtitle}>Here's the feedback on your application</p>
                    {applicationStatus && (
                        <span className={`${styles.statusBadge} ${styles[applicationStatus]}`}>
                            {applicationStatus.charAt(0).toUpperCase() + applicationStatus.slice(1)}
                        </span>
                    )}
                </div>

                {/* Quiz Scores Card */}
                <QuizScoreCard scores={quizScores} />

                {/* Interview Scores Card */}
                <InterviewScoreCard scores={interviewScores} />

                {/* Rejection Reason Card */}
                <div className={styles.reasonCard}>
                    <div className={styles.reasonHeader}>
                        <div className={styles.reasonIcon}>
                            <FaExclamationCircle />
                        </div>
                        <h2 className={styles.reasonTitle}>Rejection Reason</h2>
                    </div>
                    <div className={styles.reasonContent}>
                        {rejectionReason ? (
                            <p className={styles.reasonText}>{rejectionReason}</p>
                        ) : (
                            <div className={styles.noReason}>
                                <FaInfoCircle className={styles.noReasonIcon} />
                                <span>No rejection reason was provided for this application.</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Back Button */}
                <button className={styles.backButton} onClick={() => navigate(-1)}>
                    <FaArrowLeft />
                    Back to Applications
                </button>
            </div>
        </main>
    );
}