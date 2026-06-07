import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./FindJobsMain.module.css";
import FindJobsFilters from "./FindJobsFilters";
import { 
    FiMapPin, 
    FiBriefcase, 
    FiClock, 
    FiBookmark, 
    FiDollarSign,
    FiCalendar,
    FiStar,
    FiTrendingUp,
    FiExternalLink,
    FiHome,
    FiHeart,
    FiActivity,
    FiCheck,
    FiX,
    FiClock as FiTimer,
    FiFileText,
    FiAward,
    FiLoader
} from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import { handleApply, getJobs } from "../../../services/JobService";
import { Interact, getRecommendationsForCandidate } from "../../../services/RecommendationService";
import { useQuery } from '@tanstack/react-query';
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

// Helper function to format date to relative time
const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffWeeks < 4) return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;
    return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
};

// Helper function to get active benefits
const getActiveBenefits = (benefits) => {
    if (!benefits) return [];
    const benefitLabels = {
        gymMembership: "Gym",
        healthInsurance: "Health Insurance",
        paidTimeoff: "PTO",
        remoteWork: "Remote",
        retirement401k: "401k"
    };
    return Object.entries(benefits)
        .filter((entry) => entry[1] === true)
        .map(([key]) => benefitLabels[key] || key);
};

export default function FindJobsMain() {
    const { auth } = useAuth();
    const token = auth?.accessToken;
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("recommended");
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [appliedJobTitle, setAppliedJobTitle] = useState("");
    const [isApplying, setIsApplying] = useState(null);
    const [savedJobIds, setSavedJobIds] = useState(new Set());
    const [filters, setFilters] = useState({
        search: "",
        location: "",
        type: "All",
        workMode: "All",
        level: "All"
    });
    
    const listRef = useRef(null);

    // Query for recommended jobs - cached and won't refetch on tab switch
    const { 
        data: recommendedJobs = [], 
        isLoading: isLoadingRecommended 
    } = useQuery({
        queryKey: ['recommendedJobs', token],
        queryFn: async () => {
            const res = await getRecommendationsForCandidate(token);
            return res?.jobs || [];
        },
        enabled: !!token,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    // Query for all jobs - cached and won't refetch on tab switch
    const { 
        data: allJobs = [], 
        isLoading: isLoadingAllJobs 
    } = useQuery({
        queryKey: ['allJobs', token],
        queryFn: () => getJobs(token),
        enabled: !!token,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    // Get current jobs based on active tab with saved state
    const jobs = useMemo(() => {
        const sourceJobs = activeTab === "AllJobs" ? allJobs : recommendedJobs;
        return sourceJobs.map(job => ({
            ...job,
            saved: savedJobIds.has(job._id)
        }));
    }, [activeTab, recommendedJobs, allJobs, savedJobIds]);
    console.log("Jobs to display:", jobs);
    // Filter jobs using useMemo for better performance
    const filteredJobs = useMemo(() => {
        let result = [...jobs];

        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            result = result.filter(job =>
                job.jobTitle?.toLowerCase().includes(searchLower) ||
                job.jobDescription?.toLowerCase().includes(searchLower) ||
                job.skills?.some(s => s.toLowerCase().includes(searchLower))
            );
        }

        if (filters.location) {
            const locationLower = filters.location.toLowerCase();
            result = result.filter(job =>
                job.location?.toLowerCase().includes(locationLower)
            );
        }

        if (filters.type !== "All") {
            // Map filter value to backend employmentType format
            const typeMap = {
                "Full Time": "fullTime",
                "Part Time": "partTime",
                "Contract": "contract",
                "Internship": "internship",
                "Freelance": "freelance"
            };
            const backendType = typeMap[filters.type] || filters.type;
            result = result.filter(job => job.employmentType === backendType);
        }

        if (filters.workMode !== "All") {
            // Filter by remote work benefit
            if (filters.workMode === "Remote") {
                result = result.filter(job => job.benefits?.remoteWork === true);
            } else if (filters.workMode === "On-site") {
                result = result.filter(job => job.benefits?.remoteWork !== true);
            }
        }

        // Filter by job status (only show active jobs by default)
        result = result.filter(job => job.jobStatus === "active");

        return result;
    }, [filters, jobs]);

    // Lazy reveal animation
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add(styles.visible);
                    }
                });
            },
            { threshold: 0.1 }
        );

        if (listRef.current) observer.observe(listRef.current);

        return () => observer.disconnect();
    }, []);

    const toggleSaveJob = (jobId) => {
        setSavedJobIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(jobId)) {
                newSet.delete(jobId);
            } else {
                newSet.add(jobId);
            }
            return newSet;
        });
    };

    // Error state for displaying error messages
    const [applicationError, setApplicationError] = useState(null);

    const handleApply1 = async (jobId, jobTitle , token)=> {
        setIsApplying(jobId);
        setApplicationError(null);
        try {
            const data = await handleApply(jobId, token);
            if (data?.error) {
                setApplicationError(data.error || "Failed to submit application. Please try again.");
                return;
            }
            if (data) {
                // Track interaction for recommendation system
                await Interact(token, jobId);
                await Interact(token, jobId);
                setAppliedJobTitle(jobTitle);
                setShowSuccessModal(true);
            }
            return data;
        } catch (error) {
            console.error("Application Error:", error);
            setApplicationError(error.message || "An unexpected error occurred. Please try again.");
        } finally {
            setIsApplying(null);
        }
    };

    // Close error message
    const closeErrorMessage = () => {
        setApplicationError(null);
    };
        

    const closeSuccessModal = () => {
        setShowSuccessModal(false);
        setAppliedJobTitle("");
    };

    // Get all saved jobs from both recommended and all jobs
    const allSavedJobs = useMemo(() => {
        const allJobsMap = new Map();
        // Add jobs from both sources to avoid duplicates
        [...recommendedJobs, ...allJobs].forEach(job => {
            if (savedJobIds.has(job._id)) {
                allJobsMap.set(job._id, { ...job, saved: true });
            }
        });
        return Array.from(allJobsMap.values());
    }, [recommendedJobs, allJobs, savedJobIds]);

    const displayedJobs = activeTab === "saved" 
        ? allSavedJobs 
        : filteredJobs;

    // Loading state
    const isLoading = activeTab === "recommended" ? isLoadingRecommended : 
                      activeTab === "AllJobs" ? isLoadingAllJobs : false;

    return (
        <div className={styles.findJobsMain}>
            {/* Error Banner */}
            {applicationError && (
                <div className={styles.errorBanner}>
                    <FiX className={styles.errorIcon} />
                    <span>{applicationError}</span>
                    <button className={styles.errorClose} onClick={closeErrorMessage}>
                        <FiX />
                    </button>
                </div>
            )}

            {/* Page Header */}
            <div className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>
                    <FiStar className={styles.titleIcon} />
                    Explore New Career Opportunities
                </h1>
                <p className={styles.pageSubtitle}>
                    Find your dream job from thousands of listings
                </p>
            </div>

            {/* Filters */}
            <FindJobsFilters 
                filters={filters} 
                setFilters={setFilters} 
                totalCount={filteredJobs.length}
            />

            {/* Tabs */}
            <div className={styles.tabsWrapper}>
                <button 
                    className={`${styles.tab} ${activeTab === "recommended" ? styles.activeTab : ""}`}
                    onClick={() => setActiveTab("recommended")}
                >
                    <FiTrendingUp />
                    Recommended
                    {isLoadingRecommended && <FiLoader className={styles.tabLoader} />}
                </button>
                <button 
                    className={`${styles.tab} ${activeTab === "AllJobs" ? styles.activeTab : ""}`}
                    onClick={() => setActiveTab("AllJobs")}
                >
                    <FiTrendingUp />
                    All jobs
                    {isLoadingAllJobs && <FiLoader className={styles.tabLoader} />}
                </button>
                <button 
                    className={`${styles.tab} ${activeTab === "saved" ? styles.activeTab : ""}`}
                    onClick={() => setActiveTab("saved")}
                >
                    <FiBookmark />
                    Saved Jobs
                    <span className={styles.tabBadge}>{savedJobIds.size}</span>
                </button>
            </div>

            {/* Job Listings */}
            <div className={styles.jobsList} ref={listRef}>
                {isLoading ? (
                    <div className={styles.loadingState}>
                        <FiLoader className={styles.loadingSpinner} />
                        <p>Loading jobs...</p>
                    </div>
                ) : displayedJobs.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>
                            <FiBriefcase />
                        </div>
                        <h3>No Jobs Found</h3>
                        <p>
                            {activeTab === "saved" 
                                ? "You haven't saved any jobs yet" 
                                : "Try adjusting your filters or search criteria"}
                        </p>
                    </div>
                ) : (
                    displayedJobs.map((job, index) => (
                    <div 
                        key={job._id} 
                        className={styles.jobCard}
                        style={{ animationDelay: `${index * 0.05}s` }}
                    >
                        <div className={styles.jobNumber}>{index + 1}</div>
                        <div className={styles.jobMain}>
                            <div className={styles.jobContent}>
                                <div className={styles.jobHeader}>
                                    <h3 
                                        className={styles.jobTitle}
                                        onClick={async () => {navigate(`/showJobDetails` , {state : {jobId : job._id}}); await Interact(token, job._id);}}
                                    >
                                        {job.jobTitle}
                                    </h3>
                                    <p className={styles.companyName}>{job.companyName}</p>
                                    <div className={styles.jobBadges}>
                                        <span className={`${styles.badge} ${styles.typeBadge}`}>
                                            {formatEmploymentType(job.employmentType)}
                                        </span>
                                        {job.benefits?.remoteWork && (
                                            <span className={`${styles.badge} ${styles.modeBadge}`}>
                                                <FiHome /> Remote
                                            </span>
                                        )}
                                        <span className={`${styles.badge} ${styles.statusBadge}`}>
                                            {job.jobStatus}
                                        </span>
                                    </div>
                                </div>
                                
                                <div className={styles.companyInfo}>
                                    <span className={styles.location}>
                                        <FiMapPin />
                                        {job.location}
                                    </span>
                                </div>

                                <div className={styles.jobMeta}>
                                    {job.experience && (
                                        <span className={styles.metaItem}>
                                            <FiBriefcase />
                                            {job.experience}
                                        </span>
                                    )}
                                    {job.salaryRange && (
                                        <span className={styles.metaItem}>
                                            <FiDollarSign />
                                            {job.salaryRange}
                                        </span>
                                    )}
                                </div>

                                {/* Job Description */}
                                {job.jobDescription && (
                                    <p className={styles.jobDescription}>
                                        {job.jobDescription.length > 150 
                                            ? `${job.jobDescription.substring(0, 150)}...` 
                                            : job.jobDescription}
                                    </p>
                                )}

                                {/* Benefits */}
                                {getActiveBenefits(job.benefits).length > 0 && (
                                    <div className={styles.benefitsRow}>
                                        {getActiveBenefits(job.benefits).slice(0, 4).map((benefit, idx) => (
                                            <span key={idx} className={styles.benefit}>
                                                <FiHeart /> {benefit}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className={styles.skillsRow}>
                                    {job.skills?.slice(0, 5).map((skill, idx) => (
                                        <span key={idx} className={styles.skill}>{skill}</span>
                                    ))}
                                    {job.skills?.length > 5 && (
                                        <span className={styles.moreSkills}>
                                            +{job.skills.length - 5}
                                        </span>
                                    )}
                                </div>

                                <div className={styles.postedTime}>
                                    <FiCalendar />
                                    {formatRelativeTime(job.createdAt)}
                                </div>
                            </div>

                            <div className={styles.jobLogo}>
                                <div className={styles.logoPlaceholder}>
                                    <FiActivity />
                                </div>
                            </div>
                        </div>

                        <div className={styles.jobActions}>
                            <button 
                                className={`${styles.actionBtn} ${job.saved ? styles.saved : ""}`}
                                onClick={async () => {toggleSaveJob(job._id); const data = await Interact(token, job._id);}}
                            >
                                <FiBookmark />
                                {job.saved ? "Saved" : "Save"}
                            </button>
                            <button 
                                className={`${styles.applyBtn} ${isApplying === job._id ? styles.applying : ""}`}
                                onClick={() => handleApply1(job._id, job.jobTitle, token)}
                                disabled={isApplying === job._id}
                            >
                                {isApplying === job._id ? (
                                    <>
                                        <div className={styles.applySpinner}></div>
                                        Applying...
                                    </>
                                ) : (
                                    <>
                                        <FiExternalLink />
                                        Apply Now
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                    ))
                )}
            </div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className={styles.modalOverlay} onClick={closeSuccessModal}>
                    <div className={styles.successModal} onClick={(e) => e.stopPropagation()}>
                        {/* Close Button */}
                        <button className={styles.modalClose} onClick={closeSuccessModal}>
                            <FiX />
                        </button>

                        {/* Animated Background */}
                        <div className={styles.modalParticles}>
                            {[...Array(12)].map((_, i) => (
                                <div 
                                    key={i} 
                                    className={styles.modalParticle}
                                    style={{ 
                                        "--delay": `${i * 0.1}s`,
                                        "--angle": `${i * 30}deg`
                                    }}
                                />
                            ))}
                        </div>

                        {/* Success Icon */}
                        <div className={styles.successIconWrapper}>
                            <div className={styles.successIconRing}>
                                <div className={styles.successIconInner}>
                                    <FiCheck className={styles.successCheckIcon} />
                                </div>
                            </div>
                            <div className={styles.successIconGlow}></div>
                        </div>

                        {/* Content */}
                        <div className={styles.successContent}>
                            <h2 className={styles.successTitle}>Application Submitted!</h2>
                            <p className={styles.successJobTitle}>
                                <FiBriefcase />
                                {appliedJobTitle}
                            </p>
                            <p className={styles.successMessage}>
                                Your application has been successfully submitted. Please wait for the exam to open.
                            </p>
                        </div>

                        {/* Steps */}
                        <div className={styles.successSteps}>
                            <div className={`${styles.successStep} ${styles.stepCompleted}`}>
                                <div className={styles.stepIcon}>
                                    <FiFileText />
                                </div>
                                <div className={styles.stepContent}>
                                    <span className={styles.stepTitle}>Application Sent</span>
                                    <span className={styles.stepStatus}>Completed</span>
                                </div>
                                <FiCheck className={styles.stepCheck} />
                            </div>
                            <div className={`${styles.successStep} ${styles.stepPending}`}>
                                <div className={styles.stepIcon}>
                                    <FiTimer />
                                </div>
                                <div className={styles.stepContent}>
                                    <span className={styles.stepTitle}>Wait for Exam</span>
                                    <span className={styles.stepStatus}>Pending</span>
                                </div>
                                <div className={styles.stepPulse}></div>
                            </div>
                            <div className={`${styles.successStep} ${styles.stepUpcoming}`}>
                                <div className={styles.stepIcon}>
                                    <FiAward />
                                </div>
                                <div className={styles.stepContent}>
                                    <span className={styles.stepTitle}>Complete Exam</span>
                                    <span className={styles.stepStatus}>Upcoming</span>
                                </div>
                            </div>
                        </div>

                        {/* Info Box */}
                        <div className={styles.successInfo}>
                            <FiTimer className={styles.infoIcon} />
                            <span>You will be notified when the exam becomes available</span>
                        </div>

                        {/* Action Button */}
                        <button className={styles.successBtn} onClick={closeSuccessModal}>
                            <FiCheck />
                            Got it, Thanks!
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
