import { useState } from "react";
import styles from "./JobPostingsList.module.css";
import { 
    FiMapPin, 
    FiBriefcase, 
    FiCalendar, 
    FiUsers,
    FiEdit2,
    FiTrash2,
    FiMoreVertical,
    FiEye,
    FiPause,
    FiPlay,
    FiClock,
    FiDollarSign,
    FiChevronDown,
    FiChevronUp,FiPlus
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";

export default function JobPostingsList({ 
    jobs, 
    onStatusChange,
    onDelete,
    viewMode = "list"
}) {
    const [expandedId, setExpandedId] = useState(null);
    const [activeMenu, setActiveMenu] = useState(null);

    const getStatusColor = (status) => {
        switch (status) {
            case "active": return styles.statusActive;
            case "completed": return styles.statusCompleted;
            case "cancelled": return styles.statusCancelled;
            default: return "";
        }
    };

    const getStatusLabel = (status) => {
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        if (diff === 0) return "Today";
        if (diff === 1) return "Yesterday";
        if (diff < 7) return `${diff} days ago`;
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };
    const navigate = useNavigate();
    const formatSalary = (job) => {
        // Handle salary as a string (from backend) or as min/max numbers
        if (job.salary) {
            return job.salary;
        }
        if (job.salaryMin && job.salaryMax) {
            const formatNum = (num) => {
                if (num >= 1000) return `$${(num / 1000).toFixed(0)}k`;
                return `$${num}`;
            };
            return `${formatNum(job.salaryMin)} - ${formatNum(job.salaryMax)}`;
        }
        return "Not specified";
    };

    const toggleExpanded = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    
    if (!jobs || jobs.length === 0) {
        return (
            <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>
                    <FiBriefcase />
                </div>
                <h3>No Job Postings Found</h3>
                <p>Try adjusting your filters or create a new job posting</p>
                <Link to="/postJob" className={styles.createBtn}>
                    Create Job Posting
                </Link>
            </div>
        );
    }

    return (
        <div className={`${styles.listContainer} ${viewMode === "grid" ? styles.gridMode : ""}`}>
            {viewMode === "list" ? (
                <div className={styles.tableScroller}>
                    <div className={styles.tableInner}>
                        <div className={styles.tableHeader}>
                            <div className={styles.headerCell}>Job Title</div>
                            <div className={styles.headerCell}>Department</div>
                            <div className={styles.headerCell}>Type</div>
                            <div className={styles.headerCell}>Applicants</div>
                            <div className={styles.headerCell}>Status</div>
                            <div className={styles.headerCell}>Posted</div>
                            <div className={styles.headerCell}>Actions</div>
                        </div>

                        <div className={styles.tableBody}>
                            {jobs.map((job, index) => {
                                const isMenuOpen = activeMenu === job.id;
                                return (
                                <div
                                    key={job.id}
                                    className={`${styles.jobRow} ${isMenuOpen ? styles.menuOpenRow : ""}`}
                                    style={{ animationDelay: `${index * 0.05}s` }}
                                >
                                    <div className={styles.rowMain}>
                                        {/* Job Info */}
                                        <div className={styles.jobInfo}>
                                            <div className={styles.jobIcon}>
                                                <FiBriefcase />
                                            </div>
                                            <div className={styles.titleBlock}>
                                                <span className={styles.title}>{job.title}</span>
                                                <span className={styles.location}>
                                                    <FiMapPin />
                                                    {job.location}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Department */}
                                        <div className={styles.departmentCell}>
                                            <span className={styles.departmentBadge}>{job.department}</span>
                                        </div>

                                        {/* Type */}
                                        <div className={styles.typeCell}>
                                            <span className={styles.typeBadge}>{job.type}</span>
                                        </div>

                                        {/* Applicants */}
                                        <div className={styles.applicantsCell}>
                                            <div className={styles.applicantsCount}>
                                                <FiUsers className={styles.cellIcon} />
                                                <span className={styles.applicantsNumber}>{job.applicants}</span>
                                            </div>
                                            {job.newApplicants > 0 && (
                                                <span className={styles.newBadge}>+{job.newApplicants} new</span>
                                            )}
                                        </div>

                                        {/* Status */}
                                        <div className={styles.statusCell}>
                                            <span className={`${styles.statusBadge} ${getStatusColor(job.status)}`}>
                                                {getStatusLabel(job.status)}
                                            </span>
                                        </div>

                                        {/* Posted Date */}
                                        <div className={styles.dateCell}>
                                            <FiCalendar className={styles.cellIcon} />
                                            <span>{formatDate(job.postedDate)}</span>
                                        </div>

                                        {/* Actions */}
                                        <div className={styles.actionsCell}>
                                            <button
                                                className={styles.actionBtn}
                                                onClick={() => toggleExpanded(job.id)}
                                                title="View Details"
                                            >
                                                {expandedId === job.id ? <FiChevronUp /> : <FiChevronDown />}
                                            </button>
                                            <Link to={`/postJob?edit=${job.id}`} className={styles.actionBtn} title="Edit">
                                                <FiEdit2 />
                                            </Link>
                                            <div className={styles.menuWrapper}>
                                                <button
                                                    className={styles.actionBtn}
                                                    onClick={() => setActiveMenu(activeMenu === job.id ? null : job.id)}
                                                >
                                                    <FiMoreVertical />
                                                </button>
                                                {isMenuOpen && (
                                                    <div className={styles.actionMenu}>
                                                        {job.status === "active" && (
                                                            <>
                                                                <button onClick={() => { navigate(`/add-questions?jobId=${job.id}`, { state: { jobId: job.id } }); setActiveMenu(null); }}>
                                                                    <FiPlus /> Add Questions
                                                                </button>
                                                                <button onClick={() => { onStatusChange(job.id, "completed"); setActiveMenu(null); }}>
                                                                    <FiPlay /> Mark Completed
                                                                </button>
                                                                <button onClick={() => { onStatusChange(job.id, "cancelled"); setActiveMenu(null); }}>
                                                                    <FiPause /> Cancel Job
                                                                </button>
                                                            </>
                                                        )}
                                                        {job.status === "completed" && (
                                                            <button onClick={() => { onStatusChange(job.id, "active"); setActiveMenu(null); }}>
                                                                <FiPlay /> Reactivate Job
                                                            </button>
                                                        )}
                                                        {job.status === "cancelled" && (
                                                            <button onClick={() => { onStatusChange(job.id, "active"); setActiveMenu(null); }}>
                                                                <FiPlay /> Reactivate Job
                                                            </button>
                                                        )}
                                                        <button className={styles.deleteBtn} onClick={() => { onDelete(job.id); setActiveMenu(null); }}>
                                                            <FiTrash2 /> Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded Details */}
                                    <div className={`${styles.expandedDetails} ${expandedId === job.id ? styles.expanded : ""}`}>
                                        <div className={styles.detailsGrid}>
                                            <div className={styles.detailCard}>
                                                <h4>Salary Range</h4>
                                                <p><FiDollarSign /> {formatSalary(job)}</p>
                                            </div>
                                            <div className={styles.detailCard}>
                                                <h4>Experience Required</h4>
                                                <p><FiClock /> {job.experience.slice(0, 100) || "Not specified"}...</p>
                                            </div>
                                            <div className={styles.detailCard}>
                                                <h4>Required Skills</h4>
                                                <div className={styles.skillTags}>
                                                    {job.skills?.map((skill, idx) => (
                                                        <span key={idx} className={styles.skillTag}>{skill}</span>
                                                    )) || <span>No skills listed</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className={styles.description}>
                                            <h4>Job Description</h4>
                                            <p>{job.description ? job.description.slice(0, 100) + "..." : "No description available"}</p>
                                        </div>
                                        <div className={styles.detailActions}>
                                            <Link to={`/applicants?id=${job.id}`} className={styles.primaryBtn} >
                                                <FiUsers /> View Applicants
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )})}
                        </div>
                    </div>
                </div>
            ) : (
                <div className={styles.gridBody}>
                    {jobs.map((job, index) => (
                        <div
                            key={job.id}
                            className={styles.gridCard}
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                        <div className={styles.rowMain}>
                            {/* Job Info */}
                            <div className={styles.jobInfo}>
                                <div className={styles.jobIcon}>
                                    <FiBriefcase />
                                </div>
                                <div className={styles.titleBlock}>
                                    <span className={styles.title}>{job.title}</span>
                                    <span className={styles.location}>
                                        <FiMapPin />
                                        {job.location}
                                    </span>
                                </div>
                            </div>

                            {/* Department */}
                            <div className={styles.departmentCell}>
                                <span className={styles.departmentBadge}>{job.department}</span>
                            </div>

                            {/* Type */}
                            <div className={styles.typeCell}>
                                <span className={styles.typeBadge}>{job.type}</span>
                            </div>

                            {/* Applicants */}
                            <div className={styles.applicantsCell}>
                                <div className={styles.applicantsCount}>
                                    <FiUsers className={styles.cellIcon} />
                                    <span className={styles.applicantsNumber}>{job.applicants}</span>
                                </div>
                                {job.newApplicants > 0 && (
                                    <span className={styles.newBadge}>+{job.newApplicants} new</span>
                                )}
                            </div>

                            {/* Status */}
                            <div className={styles.statusCell}>
                                <span className={`${styles.statusBadge} ${getStatusColor(job.status)}`}>
                                    {getStatusLabel(job.status)}
                                </span>
                            </div>

                            {/* Posted Date */}
                            <div className={styles.dateCell}>
                                <FiCalendar className={styles.cellIcon} />
                                <span>{formatDate(job.postedDate)}</span>
                            </div>

                            {/* Actions */}
                            <div className={styles.actionsCell}>
                                <button 
                                    className={styles.actionBtn}
                                    onClick={() => toggleExpanded(job.id)}
                                    title="View Details"
                                >
                                    {expandedId === job.id ? <FiChevronUp /> : <FiChevronDown />}
                                </button>
                                <Link to={`/postJob?edit=${job.id}`} className={styles.actionBtn} title="Edit">
                                    <FiEdit2 />
                                </Link>
                                <div className={styles.menuWrapper}>
                                    <button 
                                        className={styles.actionBtn}
                                        onClick={() => setActiveMenu(activeMenu === job.id ? null : job.id)}
                                    >
                                        <FiMoreVertical />
                                    </button>
                                    {activeMenu === job.id && (
                                        <div className={styles.actionMenu}>
                                            {job.status === "active" && (
                                                <>
                                                    <button onClick={() => { onStatusChange(job.id, "completed"); setActiveMenu(null); }}>
                                                        <FiPlay /> Mark Completed
                                                    </button>
                                                    <button onClick={() => { onStatusChange(job.id, "cancelled"); setActiveMenu(null); }}>
                                                        <FiPause /> Cancel Job
                                                    </button>
                                                </>
                                            )}
                                            {job.status === "completed" && (
                                                <button onClick={() => { onStatusChange(job.id, "active"); setActiveMenu(null); }}>
                                                    <FiPlay /> Reactivate Job
                                                </button>
                                            )}
                                            {job.status === "cancelled" && (
                                                <button onClick={() => { onStatusChange(job.id, "active"); setActiveMenu(null); }}>
                                                    <FiPlay /> Reactivate Job
                                                </button>
                                            )}
                                            <button className={styles.deleteBtn} onClick={() => { onDelete(job.id); setActiveMenu(null); }}>
                                                <FiTrash2 /> Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Expanded Details */}
                        <div className={`${styles.expandedDetails} ${expandedId === job.id ? styles.expanded : ""}`}>
                            <div className={styles.detailsGrid}>
                                <div className={styles.detailCard}>
                                    <h4>Salary Range</h4>
                                    <p><FiDollarSign /> {formatSalary(job)}</p>
                                </div>
                                <div className={styles.detailCard}>
                                    <h4>Experience Required</h4>
                                    <p><FiClock /> {job.experience.slice(0, 100) || "Not specified"}...</p>
                                </div>
                                <div className={styles.detailCard}>
                                    <h4>Required Skills</h4>
                                    <div className={styles.skillTags}>
                                        {job.skills?.map((skill, idx) => (
                                            <span key={idx} className={styles.skillTag}>{skill}</span>
                                        )) || <span>No skills listed</span>}
                                    </div>
                                </div>
                            </div>
                            <div className={styles.description}>
                                <h4>Job Description</h4>
                                <p>{job.description ? job.description.slice(0, 100) + "..." : "No description available"}</p>
                            </div>
                            <div className={styles.detailActions}>
                                <Link to={`/applicants?id=${job.id}`} className={styles.primaryBtn} >
                                    <FiUsers /> View Applicants
                                </Link>
                            </div>
                        </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
