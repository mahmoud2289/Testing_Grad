import { useState, useEffect, useRef, useCallback } from "react";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import ApplicantsFilters from "../components/Employeer/Applicants/ApplicantsFilters";
import ApplicantsList from "../components/Employeer/Applicants/ApplicantsList";
import styles from "./Applicants.module.css";
import { FiUsers, FiUserCheck, FiUserX, FiClock, FiTrendingUp, FiLoader, FiAlertCircle } from "react-icons/fi";
import { getAllApplicants } from "../services/ApplicantsService";
import useAuth from "../hooks/useAuth";
import { useParams, useSearchParams } from "react-router-dom";
import { getApplicantsPerJob } from "../services/ApplicantsService";
// Map backend applicationStatus to UI-friendly status
const mapApplicationStatus = (backendStatus) => {
    const statusMap = {
        "applied": "new",
        "quiz": "reviewing",
        "quiz_completed": "reviewing",
        "shortlisted": "shortlisted",
        "interviewed": "interviewed",
        "rejected": "rejected",
        "hired": "shortlisted"
    };
    return statusMap[backendStatus?.toLowerCase()] || "new";
};

// Transform backend applicant data to UI format
const transformApplicantData = (backendData) => {
    if (!backendData || !Array.isArray(backendData)) return [];
    console.log("Transforming backend applicant data:", backendData);
    return backendData.map((app, index) => ({
        id: app._id || `app-${index}`,
        name: app.user?.fullName || "Unknown Applicant",
        email: app.user?.email || "No email",
        position: app.job?.jobTitle || "Unknown Position",
        appliedDate: app.createdAt || new Date().toISOString(),
        status: mapApplicationStatus(app.applicationStatus),
        matchScore: app.matchScore || Math.floor(Math.random() * 30) + 70, // Random score if not provided
        avatar: app.user?.profilePicture || null,
        resume: app.user?.resume || null,
        userId: app.user?._id,
        jobId: app.job?._id,
        applicationStatus: app.applicationStatus, // Keep original status for reference
        // Interview data
        interviewScore: app.interview?.totalScore || 0,
        interviewCheatingScore: app.interview?.cheatingScore || 0,
        interviewVideoUrl: app.interview?.videoUrl || null,
        // Quiz data
        quizScore: app.quiz?.totalQuizScore || 0,
        quizMcqScore: app.quiz?.totalMcqScore || 0,
        quizOpenScore: app.quiz?.totalOpenScore || 0,
        quizCheatingScore: app.quiz?.cheatingScore || 0,
        quizVideoUrl: app.quiz?.videoUrl || null,
        // Rejection reason
        rejectionReason: app.rejectionReason || null
    }));
};

export default function Applicants() {
    const [applicants, setApplicants] = useState([]);
    const [filteredApplicants, setFilteredApplicants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        search: "",
        status: "all",
        position: "all",
        sortBy: "date"
    });
    const [selectedApplicants, setSelectedApplicants] = useState([]);
    const [viewMode, setViewMode] = useState("list");

    // Refs for lazy reveal
    const statsRef = useRef(null);
    const filtersRef = useRef(null);
    const listRef = useRef(null);

    const { auth } = useAuth();
    const token = auth?.accessToken;
    // Stats calculation
    const stats = {
        total: applicants.length,
        new: applicants.filter(a => a.status === "new").length,
        shortlisted: applicants.filter(a => a.status === "shortlisted" || a.status === "interviewed").length,
        rejected: applicants.filter(a => a.status === "rejected").length
    };

    // Unique positions for filter
    const positions = [...new Set(applicants.map(a => a.position))];
    const [searchParams] = useSearchParams();
    const id = searchParams.get("id");
    // Fetch applicants from backend
    const getApplicants = useCallback(async () => {
        if (!token) {
            setError("Authentication required");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const applicantsData = await getAllApplicants(token);
            
            // Transform the backend data to UI format
            const transformedData = transformApplicantData(applicantsData);
            setApplicants(transformedData);
            setFilteredApplicants(transformedData);
        } catch (err) {
            console.error("Error fetching applicants:", err);
            setError("Failed to load applicants. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [token]);

    const getApplicantsPerJob1 =async (jobId) => {
        if (!token) {
            setError("Authentication required");
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const applicantsData = await getApplicantsPerJob(jobId, token);
            
            // Transform the backend data to UI format
            const transformedData = transformApplicantData(applicantsData);setApplicants(transformedData);
            setFilteredApplicants(transformedData);
        } catch (err) {
            console.error("Error fetching applicants:", err);
            setError("Failed to load applicants. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect( () => {
        if(!id)
        {
            getApplicants();
        }else{
            getApplicantsPerJob1(id);
        }
    }, [getApplicants]);

    // Filter applicants
    useEffect(() => {
        let result = [...applicants];
        
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            result = result.filter(a =>
                a.name.toLowerCase().includes(searchLower) ||
                a.email.toLowerCase().includes(searchLower) ||
                a.skills.some(s => s.toLowerCase().includes(searchLower))
            );
        }

        // Status filter
        if (filters.status !== "all") {
            result = result.filter(a => a.status === filters.status);
        }

        // Position filter
        if (filters.position !== "all") {
            result = result.filter(a => a.position === filters.position);
        }

        // Sorting
        switch (filters.sortBy) {
            case "date":
                result.sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate));
                break;
            case "score":
                result.sort((a, b) => b.matchScore - a.matchScore);
                break;
            case "name":
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            default:
                break;
        }

        setFilteredApplicants(result);
    }, [filters, applicants]);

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

        [statsRef, filtersRef, listRef].forEach((ref) => {
            if (ref.current) observer.observe(ref.current);
        });

        return () => observer.disconnect();
    }, []);

    const handleStatusChange = (applicantId, newStatus) => {
        setApplicants(prev =>
            prev.map(a => a.id === applicantId ? { ...a, status: newStatus } : a)
        );
    };

    const handleSelectApplicant = (applicantId) => {
        setSelectedApplicants(prev =>
            prev.includes(applicantId)
                ? prev.filter(id => id !== applicantId)
                : [...prev, applicantId]
        );
    };

    const handleSelectAll = () => {
        if (selectedApplicants.length === filteredApplicants.length) {
            setSelectedApplicants([]);
        } else {
            setSelectedApplicants(filteredApplicants.map(a => a.id));
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className={styles.page}>
                <Header />
                <main className={styles.main}>
                    <div className={styles.loadingContainer}>
                        <div className={styles.loadingSpinner}>
                            <FiLoader className={styles.spinnerIcon} />
                        </div>
                        <p className={styles.loadingText}>Loading applicants...</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className={styles.page}>
                <Header />
                <main className={styles.main}>
                    <div className={styles.errorContainer}>
                        <div className={styles.errorIcon}>
                            <FiAlertCircle />
                        </div>
                        <h2 className={styles.errorTitle}>Something went wrong</h2>
                        <p className={styles.errorText}>{error}</p>
                        <button className={styles.retryButton} onClick={getApplicants}>
                            Try Again
                        </button>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }
     
    return (
        <div className={styles.page}>
            <Header />
            <main className={styles.main}>
                <div className={styles.container}>
                    {/* Page Header */}
                    <div className={styles.pageHeader}>
                        <div className={styles.headerContent}>
                            <h1 className={styles.pageTitle}>
                                <FiUsers className={styles.titleIcon} />
                                Applicants
                            </h1>
                            <p className={styles.pageSubtitle}>
                                Manage and review all job applicants in one place
                            </p>
                        </div>
                        <div className={styles.headerActions}>
                            <button className={styles.exportButton} onClick={getApplicants}>
                                Refresh
                            </button>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className={styles.statsGrid} ref={statsRef}>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>
                                <FiUsers />
                            </div>
                            <div className={styles.statContent}>
                                <span className={styles.statValue}>{stats.total}</span>
                                <span className={styles.statLabel}>Total Applicants</span>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={`${styles.statIcon} ${styles.newIcon}`}>
                                <FiClock />
                            </div>
                            <div className={styles.statContent}>
                                <span className={styles.statValue}>{stats.new}</span>
                                <span className={styles.statLabel}>New Applications</span>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={`${styles.statIcon} ${styles.shortlistedIcon}`}>
                                <FiUserCheck />
                            </div>
                            <div className={styles.statContent}>
                                <span className={styles.statValue}>{stats.shortlisted}</span>
                                <span className={styles.statLabel}>Shortlisted</span>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={`${styles.statIcon} ${styles.rejectedIcon}`}>
                                <FiUserX />
                            </div>
                            <div className={styles.statContent}>
                                <span className={styles.statValue}>{stats.rejected}</span>
                                <span className={styles.statLabel}>Rejected</span>
                            </div>
                        </div>
                    </div>

                    {/* Filters Section */}
                    <div ref={filtersRef} className={styles.filtersWrapper}>
                        <ApplicantsFilters
                            filters={filters}
                            setFilters={setFilters}
                            positions={positions}
                            totalCount={filteredApplicants.length}
                            viewMode={viewMode}
                            setViewMode={setViewMode}
                        />
                    </div>

                    {/* Applicants List */}
                    <div ref={listRef} className={styles.listWrapper}>
                        <ApplicantsList
                            applicants={filteredApplicants}
                            selectedApplicants={selectedApplicants}
                            onSelectApplicant={handleSelectApplicant}
                            onSelectAll={handleSelectAll}
                            onStatusChange={handleStatusChange}
                            viewMode={viewMode}
                        />
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}