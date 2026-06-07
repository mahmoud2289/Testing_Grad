import { useState } from "react";
import styles from "./ApplicantsList.module.css";
import { 
    FiMail, 
    FiBriefcase, 
    FiCalendar, 
    FiEye, 
    FiUser,
    FiChevronDown,
    FiChevronUp,
    FiVideo,
    FiAward,
    FiFileText
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
export default function ApplicantsList({ 
    applicants, 
    selectedApplicants, 
    onSelectApplicant, 
    onSelectAll,
    viewMode = "list"
}) {
    const navigate = useNavigate();
    const [expandedId, setExpandedId] = useState(null);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        if (diff === 0) return "Today";
        if (diff === 1) return "Yesterday";
        if (diff < 7) return `${diff} days ago`;
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    const getInitials = (name) => {
        return name.split(" ").map(n => n[0]).join("").toUpperCase();
    };

    const toggleExpanded = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    if (applicants.length === 0) {
        return (
            <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>
                    <FiUser />
                </div>
                <h3>No Applicants Found</h3>
                <p>Try adjusting your filters or search criteria</p>
            </div>
        );
    }
    console.log("Rendering ApplicantsList with applicants:", applicants);
    return (
        <div className={`${styles.listContainer} ${viewMode === "grid" ? styles.gridMode : ""}`}>
            {/* Table Header - only show in list mode */}
            {viewMode === "list" && (
                <div className={styles.tableHeader}>
                    <div className={styles.headerCell}>
                        <label className={styles.checkbox}>
                            <input
                                type="checkbox"
                                checked={selectedApplicants.length === applicants.length}
                                onChange={onSelectAll}
                            />
                            <span className={styles.checkmark}></span>
                        </label>
                        <span>Applicant</span>
                    </div>
                    <div className={styles.headerCell}>Position</div>
                    <div className={styles.headerCell}>Applied</div>
                    <div className={styles.headerCell}>Actions</div>
                </div>
            )}

            {/* Applicant Rows / Grid Cards */}
            <div className={viewMode === "grid" ? styles.gridBody : styles.tableBody}>
                {applicants.map((applicant, index) => (
                    <div 
                        key={applicant.id} 
                        className={`${viewMode === "grid" ? styles.gridCard : styles.applicantRow} ${selectedApplicants.includes(applicant.id) ? styles.selected : ""}`}
                        style={{ animationDelay: `${index * 0.05}s` }}
                    >
                        <div className={styles.rowMain}>
                            {/* Checkbox & Avatar */}
                            <div className={styles.applicantInfo}>
                                <label className={styles.checkbox}>
                                    <input
                                        type="checkbox"
                                        checked={selectedApplicants.includes(applicant.id)}
                                        onChange={() => onSelectApplicant(applicant.id)}
                                    />
                                    <span className={styles.checkmark}></span>
                                </label>
                                <div className={styles.avatar}>
                                    {applicant.avatar ? (
                                        <img src={applicant.avatar} alt={applicant.name} />
                                    ) : (
                                        <span>{getInitials(applicant.name)}</span>
                                    )}
                                </div>
                                <div className={styles.nameBlock}>
                                    <span className={styles.name}>{applicant.name}</span>
                                    <span className={styles.email}>
                                        <FiMail />
                                        {applicant.email}
                                    </span>
                                </div>
                            </div>

                            {/* Position */}
                            <div className={styles.positionCell}>
                                <FiBriefcase className={styles.cellIcon} />
                                <span>{applicant.position}</span>
                            </div>

                            {/* Applied Date */}
                            <div className={styles.dateCell}>
                                <FiCalendar className={styles.cellIcon} />
                                <span>{formatDate(applicant.appliedDate)}</span>
                            </div>

                            {/* Actions */}
                            <div className={styles.actionsCell}>
                                <button 
                                    className={styles.actionBtn}
                                    onClick={() => toggleExpanded(applicant.id)}
                                    title="View Details"
                                >
                                    {expandedId === applicant.id ? <FiChevronUp /> : <FiChevronDown />}
                                </button>
                                <button className={styles.actionBtn} title="View profile" onClick={() => navigate(`/profile/${applicant.userId}`)}>
                                    <FiEye />
                                </button>
                            </div>
                        </div>

                        {/* Expanded Details */}
                        <div className={`${styles.expandedDetails} ${expandedId === applicant.id ? styles.expanded : ""}`}>
                            <div className={styles.detailsGrid}>
                                {/* Interview Score Card */}
                                <div className={`${styles.scoreCard} ${styles.interviewScoreCard}`}>
                                    <div className={styles.scoreHeader}>
                                        <div className={styles.scoreIconWrapper}>
                                            <FiAward />
                                        </div>
                                        <span className={styles.scoreLabel}>Interview Score</span>
                                    </div>
                                    <div className={styles.scoreBody}>
                                        <div className={styles.scoreValue}>
                                            <span className={styles.scoreNumber}>{applicant.interviewScore}</span>
                                            <span className={styles.scoreMax}>/ 100</span>
                                        </div>
                                        <div className={styles.progressBar}>
                                            <div 
                                                className={styles.progressFill} 
                                                style={{ width: `${applicant.interviewScore}%` }}
                                            />
                                        </div>
                                    </div>
                                    {applicant.interviewCheatingScore > 0 && (
                                        <div className={styles.cheatingWarning}>
                                            <span>⚠️ Cheating Detected: {applicant.interviewCheatingScore}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Assessment Score Card */}
                                <div className={`${styles.scoreCard} ${styles.quizScoreCard}`}>
                                    <div className={styles.scoreHeader}>
                                        <div className={styles.scoreIconWrapper}>
                                            <FiFileText />
                                        </div>
                                        <span className={styles.scoreLabel}>Assessment Score</span>
                                    </div>
                                    <div className={styles.scoreBody}>
                                        <div className={styles.scoreValue}>
                                            <span className={styles.scoreNumber}>{applicant.quizScore}</span>
                                            <span className={styles.scoreMax}>/ 100</span>
                                        </div>
                                        <div className={styles.progressBar}>
                                            <div 
                                                className={`${styles.progressFill} ${styles.quizProgress}`} 
                                                style={{ width: `${applicant.quizScore}%` }}
                                            />
                                        </div>
                                        <div className={styles.scoreBreakdown}>
                                            <div className={styles.breakdownItem}>
                                                <span className={styles.breakdownLabel}>MCQ</span>
                                                <span className={styles.breakdownValue}>{applicant.quizMcqScore}</span>
                                            </div>
                                            <div className={styles.breakdownDivider} />
                                            <div className={styles.breakdownItem}>
                                                <span className={styles.breakdownLabel}>Open</span>
                                                <span className={styles.breakdownValue}>{applicant.quizOpenScore}</span>
                                            </div>
                                        </div>
                                    </div>
                                    {applicant.quizCheatingScore > 0 && (
                                        <div className={styles.cheatingWarning}>
                                            <span>⚠️ Cheating Detected: {applicant.quizCheatingScore}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Video Card */}
                                <div className={`${styles.scoreCard} ${styles.videoCard}`}>
                                    <div className={styles.scoreHeader}>
                                        <div className={styles.scoreIconWrapper}>
                                            <FiVideo />
                                        </div>
                                        <span className={styles.scoreLabel}>Interview Video</span>
                                    </div>
                                    {applicant.interviewVideoUrl ? (
                                        <div className={styles.videoContainer}>
                                            <video 
                                                src={applicant.interviewVideoUrl} 
                                                controls 
                                                className={styles.interviewVideo}
                                            />
                                            <a 
                                                href={applicant.interviewVideoUrl} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className={styles.videoLink}
                                            >
                                                <FiVideo /> Open in new tab
                                            </a>
                                        </div>
                                    ) : (
                                        <p className={styles.noVideo}><FiVideo /> No video available</p>
                                    )}
                                </div>
                            </div>
                            <div className={styles.detailActions}>
                                <button className={styles.primaryBtn} onClick={() => navigate("/contract" , {state : {application : applicant }})}>
                                    <FiCalendar /> Initiate Contract
                                </button>
                                <button className={styles.secondaryBtn}>
                                    <FiMail /> Send Message
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}