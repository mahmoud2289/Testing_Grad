import { FiCheck, FiX } from "react-icons/fi";
import styles from "./ApplicationItem.module.css";
import { useNavigate } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import { withdrawApplication } from "../../../services/ApplicantService";
const stateClass = {
	completed: styles.completed,
	current: styles.current,
	upcoming: styles.upcoming,
	failed: styles.failed
};

const stateIcon = {
	completed: <FiCheck />,
	failed: <FiX />
};

export default function ApplicationItem({
	id,
	job,
	company,
	location,
	appliedOn,
	status,
	statusTone = "default",
	applicationStatus,
	rejectionReason,
	rejectionStage,
	progress = [],
	summary = [],
	primaryAction,
	primaryDisabled = false,
	secondaryAction,
	tertiaryAction,
	quiz,
	interview
})
{
	const navigate = useNavigate();
	const {auth} = useAuth();
	const token = auth?.accessToken;
	const handlePrimaryAction = () => {
		if (applicationStatus === "quiz") {
			navigate("/Exam", { state: { applicationId: id } });
		} else if (applicationStatus === "interview") {
			navigate("/interview", { state: { applicationId: id } });
		} else if (applicationStatus === "offerSent" || applicationStatus === "hired") {
			navigate("/view-contract", { state: { applicationId: id } });
		}
	};
	const handleSecondaryAction = () => {
		if (applicationStatus === "rejected") {
			navigate("/rejection-details", { state: { applicationId: id } });
		}
	};

	return (
		<article className={styles.card}>
			<div className={styles.header}>
				<div>
					<h2 className={styles.jobTitle}>{job}</h2>
					<p className={styles.jobMeta}>
						{company}
						{location ? <span className={styles.separator}>·</span> : null}
						{location}
					</p>
				</div>
				<div className={styles.headerRight}>
					<span className={styles.appliedOn}>Applied on: {appliedOn}</span>
					<span className={`${styles.statusBadge} ${styles[statusTone]}`}>{status}</span>
				</div>
			</div>

			<div className={styles.progressSection}>
				<div className={styles.stepRow}>
					{progress.map((step, index) => {
						const isLast = index === progress.length - 1;
						return (
							<div key={step.label} className={styles.stepItem}>
								<div className={`${styles.stepBullet} ${stateClass[step.state] || ""}`}>
									{stateIcon[step.state] || null}
								</div>
								{!isLast && (
									<div className={`${styles.stepConnector} ${stateClass[step.state] || ""}`} />
								)}
								<span className={styles.stepLabel}>{step.label}</span>
							</div>
						);
					})}
				</div>
			</div>

			{summary.length > 0 && (
				<div className={styles.summaryRow}>
					{summary.map((metric) => (
						<div
							key={metric.label}
							className={`${styles.metricCard} ${metric.highlight ? styles.metricHighlight : ""}`}
						>
							<p className={styles.metricLabel}>{metric.label}</p>
							<p className={styles.metricValue}>{metric.value}</p>
						</div>
					))}
				</div>
			)}

			{/* Rejection Info Banner */}
			{applicationStatus === "rejected" && rejectionReason && (
				<div className={styles.rejectionBanner}>
					<FiX className={styles.rejectionIcon} />
					<div className={styles.rejectionContent}>
						<p className={styles.rejectionTitle}>
							Application Not Successful
						</p>
						<p className={styles.rejectionReason}>
							{rejectionStage === "interview" 
								? `Your application was not successful at the Interview stage. Reason: ${rejectionReason}`
								: `Your application was not successful at the Assessment stage. Reason: ${rejectionReason}`
							}
						</p>
						{rejectionStage === "interview" && interview?.totalScore !== undefined && (
							<p className={styles.rejectionScore}>
								Interview Score: {Math.round(interview.totalScore)}/100
							</p>
						)}
						{rejectionStage !== "interview" && quiz?.totalQuizScore !== undefined && (
							<p className={styles.rejectionScore}>
								Assessment Score: {Math.round(quiz.totalQuizScore)}/100
							</p>
						)}
					</div>
				</div>
			)}

			<div className={styles.actions}>
				{primaryAction ? (
					<button 
						className={`${styles.primaryButton} ${primaryDisabled ? styles.disabled : ''}`} 
						onClick={handlePrimaryAction}
						disabled={primaryDisabled}
					>
						{primaryAction}
					</button>
				) : null}
				{secondaryAction ? (
					<button className={styles.secondaryButton} onClick={handleSecondaryAction}>{secondaryAction}</button>
				) : null}
				{tertiaryAction ? (
					<button className={styles.ghostButton} onClick={ async () => {await withdrawApplication(id, token); window.location.reload();}}>{tertiaryAction}</button>
				) : null}
			</div>
		</article>
	);
}
