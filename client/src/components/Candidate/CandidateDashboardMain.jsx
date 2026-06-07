import {
    FiBriefcase,
    FiFileText,
    FiTrendingUp,
    FiClock,
    FiChevronRight,
    FiChevronLeft,
    FiSearch,
    FiMapPin,
    FiDollarSign,
    FiBookmark,
    FiArrowUpRight,
} from "react-icons/fi";
import styles from "./CandidateDashboardMain.module.css";
import { jwtDecode } from "jwt-decode";
import useAuth from "../../hooks/useAuth";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { getRecommendationsForCandidate, Interact } from "../../services/RecommendationService";
import { handleApply } from "../../services/JobService";
import { getResumeInfo } from "../../services/ResumeService";
import { getUserInfo } from "../../services/UserService";
const JOBS_PER_PAGE = 3;

export default function CandidateDashboardMain() {
    const { auth } = useAuth({});
    const token = auth?.accessToken;
    //const decryptedToken = token ? jwtDecode(token) : {};

    const [visibleSections, setVisibleSections] = useState({});
    const sectionRefs = useRef({});
    const [jobRecommendations, setJobRecommendations] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isApplying, setIsApplying] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [appliedJobTitle, setAppliedJobTitle] = useState("");
    const [userInfo , setUserInfo] = useState({
    });

    const stats = useMemo(
        () => [
            { icon: FiBriefcase, label: "Applications", value: "12", trend: "+3" },
            { icon: FiClock, label: "Interviews", value: "3", trend: "+1" },
            { icon: FiTrendingUp, label: "Profile Views", value: "48", trend: "+12" },
        ],
        []
    );
    useEffect(()=>{
        const fetchUserInfo = async()=>{
            const data = await getUserInfo(token);
            if (data?.user) {
                console.log("User info:", data.user);
                setUserInfo(data.user);
                localStorage.setItem("userName", data.user.fullName);
            }
        }
        fetchUserInfo();
    },[token])
    useEffect(() => {
        if (typeof IntersectionObserver === "undefined") {
            setVisibleSections({ hero: true, stats: true, jobs: true, actions: true });
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const key = entry.target.dataset.section;
                        setVisibleSections((prev) => ({ ...prev, [key]: true }));
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.2 }
        );

        Object.entries(sectionRefs.current).forEach(([, node]) => {
            if (node) observer.observe(node);
        });

        return () => observer.disconnect();
    }, []);

    const setSectionRef = (key) => (node) => {
        sectionRefs.current[key] = node;
    };
    useEffect(()=>{
        const getRecommendations = async ()=>{
            const data = await getRecommendationsForCandidate(token);
            if (data?.jobs) {
                setJobRecommendations(data.jobs);
            }
        }
        getRecommendations();
    } , [token])

    // Get visible jobs for carousel
    const visibleJobs = jobRecommendations.slice(currentIndex, currentIndex + JOBS_PER_PAGE);
    const canGoLeft = currentIndex > 0;
    const canGoRight = currentIndex + JOBS_PER_PAGE < jobRecommendations.length;

    const handlePrev = () => {
        if (canGoLeft) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    const handleNext = () => {
        if (canGoRight) {
            setCurrentIndex(prev => prev + 1);
        }
    };
    const handleApply1 = async (jobId, jobTitle, token) => {
        setIsApplying(jobId);
        try {
            const data = await handleApply(jobId, token);
            if (data) {
                // Track interaction for recommendation system
                await Interact(token, jobId);
                setAppliedJobTitle(jobTitle);
                setShowSuccessModal(true);
            }
            return data;
        } catch (error) {
            console.error("Application Error:", error);
        } finally {
            setIsApplying(null);
        }
    };

    const closeSuccessModal = () => {
        setShowSuccessModal(false);
        setAppliedJobTitle("");
    };
    return (
        <div className={styles.page}>
            {/* Hero */}
            <section
                ref={setSectionRef("hero")}
                data-section="hero"
                className={`${styles.hero} ${visibleSections.hero ? styles.visible : ""}`}
            >
                <div>
                    <span className={styles.greeting}>Welcome back,</span>
                    <h1 className={styles.userName}>{localStorage.getItem("userName") || userInfo.fullName}</h1>
                    <p className={styles.subtitle}>Your next opportunity is waiting.</p>
                    <div className={styles.heroActions}>
                        <Link to="/find-jobs" className={styles.primaryButton}>
                            <FiSearch /> Find jobs
                        </Link>
                        <Link to="/upload" className={styles.ghostButton}>
                            <FiFileText /> Upload CV
                        </Link>
                    </div>
                </div>
            </section>

            {/* Recommended jobs */}
            <section
                ref={setSectionRef("jobs")}
                data-section="jobs"
                className={`${styles.sectionCard} ${visibleSections.jobs ? styles.visible : ""}`}
            >
                <div className={styles.sectionHeader}>
                    <h2>Recommended jobs</h2>
                    <div className={styles.carouselControls}>
                        <button 
                            className={`${styles.carouselArrow} ${!canGoLeft ? styles.disabled : ''}`}
                            onClick={handlePrev}
                            disabled={!canGoLeft}
                            aria-label="Previous jobs"
                        >
                            <FiChevronLeft />
                        </button>
                        <span className={styles.carouselIndicator}>
                            {currentIndex + 1}-{Math.min(currentIndex + JOBS_PER_PAGE, jobRecommendations.length)} of {jobRecommendations.length}
                        </span>
                        <button 
                            className={`${styles.carouselArrow} ${!canGoRight ? styles.disabled : ''}`}
                            onClick={handleNext}
                            disabled={!canGoRight}
                            aria-label="Next jobs"
                        >
                            <FiChevronRight />
                        </button>
                    </div>
                                    <Link to="/find-jobs" className={styles.viewAll}>
                        View all jobs <FiArrowUpRight />
                    </Link>
                </div>
                <div className={styles.jobsGrid}>
                    {visibleJobs.map((job, index) => (
                        <article key={job._id} className={styles.jobCard} style={{ animationDelay: `${0.1 * index}s` }}>
                            <div className={styles.jobTop}>
                                <div>
                                    <h3>{job.jobTitle}</h3>
                                    <p className={styles.company}>{job.companyName}</p>
                                </div>
                                <span className={styles.matchBadge}>{job.employmentType}</span>
                            </div>
                            <div className={styles.jobMeta}>
                                <span>
                                    <FiMapPin /> {job.location}
                                </span>
                                <span>
                                    <FiDollarSign /> {job.salaryRange}
                                </span>
                            </div>
                            <div className={styles.skillTags}>
                                {job.skills?.slice(0, 3).map((skill, i) => (
                                    <span key={i} className={styles.skillTag}>{skill}</span>
                                ))}
                            </div>
                            <div className={styles.jobActions}>
                                <button 
                                    className={styles.primaryButton} 
                                    onClick={() => handleApply1(job._id, job.jobTitle, token)}
                                    disabled={isApplying === job._id}
                                >
                                    {isApplying === job._id ? "Applying..." : "Apply now"}
                                </button>
                                                <button className={styles.ghostButton}>
                                    <FiBookmark /> Save
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* Quick actions */}
            <section
                ref={setSectionRef("actions")}
                data-section="actions"
                className={`${styles.quickActions} ${visibleSections.actions ? styles.visible : ""}`}
            >
                <Link to="/upload" className={styles.actionCard}>
                    <FiFileText />
                    <div>
                        <h4>Upload resume</h4>
                        <p>Refresh your CV for better matches.</p>
                    </div>
                </Link>
                <Link to="/profile/myProfile" className={styles.actionCard}>
                    <FiTrendingUp />
                    <div>
                        <h4>Improve profile</h4>
                        <p>Complete details to boost visibility.</p>
                    </div>
                </Link>
                <Link to="/myApplications" className={styles.actionCard}>
                    <FiBriefcase />
                    <div>
                        <h4>My applications</h4>
                        <p>Track progress and interview dates.</p>
                    </div>
                </Link>
            </section>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className={styles.modalOverlay} onClick={closeSuccessModal}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalIcon}>✓</div>
                        <h3>Application Submitted!</h3>
                        <p>You have successfully applied for <strong>{appliedJobTitle}</strong></p>
                        <button className={styles.primaryButton} onClick={closeSuccessModal}>
                            Continue
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}