import { useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import { getJobDetails, handleApply } from "../../../services/JobService";
import { Interact } from "../../../services/RecommendationService";
import { useEffect, useState } from "react";
import {
    FiMapPin,
    FiBriefcase,
    FiDollarSign,
    FiCalendar,
    FiClock,
    FiUsers,
    FiCheck,
    FiArrowLeft,
    FiBookmark,
    FiExternalLink,
    FiHome,
    FiHeart,
    FiActivity,
    FiAward,
    FiFileText,
    FiX,
    FiLoader
} from "react-icons/fi";
import styles from "./ShowJobsDetails.module.css";

// Helper function to format employment type
const formatEmploymentType = (type) => {
    const typeMap = {
        fullTime: "Full Time",
        partTime: "Part Time",
        contract: "Contract",
        internship: "Internship",
        freelance: "Freelance"
    };
    return typeMap[type] || type;
};

// Helper function to format date
const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

// Helper function to format relative time
const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
};

// Helper function to get active benefits
const getActiveBenefits = (benefits) => {
    if (!benefits) return [];
    const benefitLabels = {
        gymMembership: { label: "Gym Membership", icon: "💪" },
        healthInsurance: { label: "Health Insurance", icon: "🏥" },
        paidTimeoff: { label: "Paid Time Off", icon: "🏖️" },
        remoteWork: { label: "Remote Work", icon: "🏠" },
        retirement401k: { label: "401(k) Plan", icon: "💰" }
    };
    return Object.entries(benefits)
        .filter((entry) => entry[1] === true)
        .map(([key]) => benefitLabels[key] || { label: key, icon: "✓" });
};

export default function ShowJobDetailsMain() {
    const location = useLocation();
    const navigate = useNavigate();
    const jobId = location.state?.jobId;
    
    const [jobDetails, setJobDetails] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSaved, setIsSaved] = useState(false);
    const [isApplying, setIsApplying] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [applicationError, setApplicationError] = useState(null);

    const { auth } = useAuth();
    const token = auth?.accessToken;

    useEffect(() => {
        const fetchJobDetails = async () => {
            if (!token || !jobId) return;
            
            setIsLoading(true);
            setError(null);
            
            try {
                const data = await getJobDetails(jobId, token);
                if (data.error) {
                    setError(data.error);
                } else {
                    setJobDetails(data.job);
                }
            } catch (err) {
                setError("Failed to load job details. Please try again later.");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchJobDetails();
    }, [token, jobId]);

    const handleApplyClick = async () => {
        setIsApplying(true);
        setApplicationError(null);
        try {
            const data = await handleApply(jobId, token);
            if (data?.error) {
                setApplicationError(data.error || "Failed to submit application. Please try again.");
                return;
            }
            if (data) {
                await Interact(token, jobId);
                setShowSuccessModal(true);
            }
        } catch (error) {
            console.error("Application Error:", error);
            setApplicationError(error.message || "An unexpected error occurred. Please try again.");
        } finally {
            setIsApplying(false);
        }
    };

    const toggleSave = async () => {
        setIsSaved(!isSaved);
        await Interact(token, jobId);
    };

    if (isLoading) {
        return (
            <div className={styles.loadingContainer}>
                <div className={styles.loadingSpinner}>
                    <FiLoader className={styles.spinnerIcon} />
                </div>
                <p>Loading job details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.errorContainer}>
                <div className={styles.errorIcon}>
                    <FiX />
                </div>
                <h2>Oops! Something went wrong</h2>
                <p>{error}</p>
                <button className={styles.backBtn} onClick={() => navigate('/find-jobs')}>
                    <FiArrowLeft />
                    Back to Jobs
                </button>
            </div>
        );
    }

    if (!jobDetails) {
        return (
            <div className={styles.errorContainer}>
                <div className={styles.errorIcon}>
                    <FiBriefcase />
                </div>
                <h2>Job Not Found</h2>
                <p>The job you're looking for doesn't exist or has been removed.</p>
                <button className={styles.backBtn} onClick={() => navigate('/find-jobs')}>
                    <FiArrowLeft />
                    Back to Jobs
                </button>
            </div>
        );
    }

    const job = jobDetails;
    const benefits = getActiveBenefits(job.benefits);

    return (
        <div className={styles.jobDetailsContainer}>
            {/* Back Navigation */}
            <button className={styles.backButton} onClick={() => navigate('/find-jobs')}>
                <FiArrowLeft />
                Back to Jobs
            </button>

            {/* Header Section */}
            <div className={styles.header}>
                <div className={styles.headerMain}>
                    <div className={styles.companyLogo}>
                        <FiActivity />
                    </div>
                    <div className={styles.headerInfo}>
                        <h1 className={styles.jobTitle}>{job.jobTitle}</h1>
                        <p className={styles.companyName}>{job.companyName}</p>
                        <div className={styles.headerMeta}>
                            <span className={styles.metaItem}>
                                <FiMapPin />
                                {job.location}
                            </span>
                            <span className={styles.metaItem}>
                                <FiClock />
                                {formatRelativeTime(job.createdAt)}
                            </span>
                        </div>
                    </div>
                </div>
                <div className={styles.headerActions}>
                    <button 
                        className={`${styles.actionBtn} ${isSaved ? styles.saved : ''}`}
                        onClick={toggleSave}
                    >
                        <FiBookmark />
                        {isSaved ? 'Saved' : 'Save'}
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className={styles.mainContent}>
                {/* Left Column - Job Details */}
                <div className={styles.leftColumn}>
                    {/* Job Overview Cards */}
                    <div className={styles.overviewCards}>
                        <div className={styles.overviewCard}>
                            <FiBriefcase className={styles.cardIcon} />
                            <div className={styles.cardContent}>
                                <span className={styles.cardLabel}>Employment Type</span>
                                <span className={styles.cardValue}>{formatEmploymentType(job.employmentType)}</span>
                            </div>
                        </div>
                        <div className={styles.overviewCard}>
                            <FiDollarSign className={styles.cardIcon} />
                            <div className={styles.cardContent}>
                                <span className={styles.cardLabel}>Salary Range</span>
                                <span className={styles.cardValue}>{job.salaryRange || 'Not specified'}</span>
                            </div>
                        </div>
                        <div className={styles.overviewCard}>
                            <FiUsers className={styles.cardIcon} />
                            <div className={styles.cardContent}>
                                <span className={styles.cardLabel}>Experience</span>
                                <span className={styles.cardValue}>{job.experience || 'Not specified'}</span>
                            </div>
                        </div>
                        <div className={styles.overviewCard}>
                            <FiCalendar className={styles.cardIcon} />
                            <div className={styles.cardContent}>
                                <span className={styles.cardLabel}>Posted On</span>
                                <span className={styles.cardValue}>{formatDate(job.createdAt)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Job Description */}
                    <div className={styles.section}>
                        <h2 className={styles.sectionTitle}>
                            <FiFileText />
                            Job Description
                        </h2>
                        <div className={styles.description}>
                            {job.jobDescription}
                        </div>
                    </div>

                    {/* Requirements */}
                    {job.requirements && (
                        <div className={styles.section}>
                            <h2 className={styles.sectionTitle}>
                                <FiCheck />
                                Requirements
                            </h2>
                            <div className={styles.description}>
                                {job.requirements}
                            </div>
                        </div>
                    )}

                    {/* Skills */}
                    {job.skills && job.skills.length > 0 && (
                        <div className={styles.section}>
                            <h2 className={styles.sectionTitle}>
                                <FiAward />
                                Required Skills
                            </h2>
                            <div className={styles.skillsGrid}>
                                {job.skills.map((skill, idx) => (
                                    <span key={idx} className={styles.skillTag}>
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Benefits */}
                    {benefits.length > 0 && (
                        <div className={styles.section}>
                            <h2 className={styles.sectionTitle}>
                                <FiHeart />
                                Benefits & Perks
                            </h2>
                            <div className={styles.benefitsGrid}>
                                {benefits.map((benefit, idx) => (
                                    <div key={idx} className={styles.benefitCard}>
                                        <span className={styles.benefitIcon}>{benefit.icon}</span>
                                        <span className={styles.benefitLabel}>{benefit.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column - Apply Card */}
                <div className={styles.rightColumn}>
                    <div className={styles.applyCard}>
                        <div className={styles.applyHeader}>
                            <h3>Ready to Apply?</h3>
                            <p>Take the next step in your career</p>
                        </div>
                        
                        {/* Application Error Message */}
                        {applicationError && (
                            <div className={styles.applicationError}>
                                <FiX className={styles.errorIcon} />
                                <span>{applicationError}</span>
                            </div>
                        )}

                        <div className={styles.applyDetails}>
                            <div className={styles.applyDetail}>
                                <FiBriefcase />
                                <span>{formatEmploymentType(job.employmentType)}</span>
                            </div>
                            {job.benefits?.remoteWork && (
                                <div className={styles.applyDetail}>
                                    <FiHome />
                                    <span>Remote Friendly</span>
                                </div>
                            )}
                            <div className={styles.applyDetail}>
                                <FiMapPin />
                                <span>{job.location}</span>
                            </div>
                        </div>

                        <button 
                            className={`${styles.applyButton} ${isApplying ? styles.applying : ''}`}
                            onClick={handleApplyClick}
                            disabled={isApplying}
                        >
                            {isApplying ? (
                                <>
                                    <FiLoader className={styles.applySpinner} />
                                    Applying...
                                </>
                            ) : (
                                <>
                                    <FiExternalLink />
                                    Apply Now
                                </>
                            )}
                        </button>

                        <p className={styles.applyNote}>
                            By applying, you agree to our terms and will be required to complete an assessment.
                        </p>
                    </div>

                    {/* Company Info Card */}
                    <div className={styles.companyCard}>
                        <h3>About the Company</h3>
                        <div className={styles.companyInfo}>
                            <div className={styles.companyLogoSmall}>
                                <FiActivity />
                            </div>
                            <div>
                                <p className={styles.companyNameSmall}>{job.companyName}</p>
                                <p className={styles.companyLocation}>
                                    <FiMapPin />
                                    {job.location}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className={styles.modalOverlay} onClick={() => setShowSuccessModal(false)}>
                    <div className={styles.successModal} onClick={(e) => e.stopPropagation()}>
                        <button className={styles.modalClose} onClick={() => setShowSuccessModal(false)}>
                            <FiX />
                        </button>

                        <div className={styles.successIconWrapper}>
                            <div className={styles.successIconRing}>
                                <FiCheck className={styles.successCheckIcon} />
                            </div>
                        </div>

                        <div className={styles.successContent}>
                            <h2>Application Submitted!</h2>
                            <p className={styles.successJobTitle}>
                                <FiBriefcase />
                                {job.jobTitle}
                            </p>
                            <p className={styles.successMessage}>
                                Your application has been successfully submitted. Please wait for the exam to open.
                            </p>
                        </div>

                        <button className={styles.successBtn} onClick={() => setShowSuccessModal(false)}>
                            <FiCheck />
                            Got it, Thanks!
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}