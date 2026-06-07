import { useState, useEffect, useRef } from "react";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import JobPostingsFilters from "../components/Employeer/JobPostings/JobPostingsFilters";
import JobPostingsList from "../components/Employeer/JobPostings/JobPostingsList";
import styles from "./JobPostings.module.css";
import { FiBriefcase, FiCheckCircle, FiXCircle, FiTrendingUp } from "react-icons/fi";
import { getJobById, changeJobStatus } from "../services/JobService";
import useAuth from "../hooks/useAuth";
import { deleteJob } from "../services/JobService";
import { getApplicantsPerJob } from "../services/ApplicantsService";
// Transform backend job data to match frontend format
const transformJob = (job, applicantCount = 0) => ({
    id: job._id,
    title: job.jobTitle,
    department: "General", // Backend doesn't have department, default value
    type: job.employmentType === "fullTime" ? "full-time" : 
          job.employmentType === "partTime" ? "part-time" : 
          job.employmentType === "contract" ? "contract" : job.employmentType,
    location: job.location,
    status: job.jobStatus, // active, completed, cancelled
    applicants: applicantCount,
    newApplicants: job.newApplicants || 0,
    postedDate: job.createdAt,
    salary: job.salaryRange,
    experience: job.jobRequirements,
    skills: job.skills || [],
    description: job.jobDescription,
    benefits: job.benefits
});

export default function JobPostings() {
    const [jobs, setJobs] = useState([]);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        search: "",
        status: "all",
        type: "all",
        department: "all",
        sortBy: "date"
    });
    const [viewMode, setViewMode] = useState("list");
    const { auth } = useAuth({});
    const token = auth?.accessToken;

    // Refs for lazy reveal
    const statsRef = useRef(null);
    const filtersRef = useRef(null);
    const listRef = useRef(null);

    // Fetch jobs from backend and get applicant counts
    useEffect(() => {
        const fetchJobs = async () => {
            if (!token) {
                setLoading(false);
                return;
            }
            
            try {
                setLoading(true);
                setError(null);
                const data = await getJobById(token);
                
                if (data && Array.isArray(data)) {
                    // Fetch applicant counts for each job
                    const jobsWithCounts = await Promise.all(
                        data.map(async (job) => {
                            try {
                                const applicants = await getApplicantsPerJob(job._id, token);
                                const count = Array.isArray(applicants) ? applicants.length : 0;
                                return transformJob(job, count);
                            } catch {
                                return transformJob(job, 0);
                            }
                        })
                    );
                    setJobs(jobsWithCounts);
                    setFilteredJobs(jobsWithCounts);
                } else {
                    setJobs([]);
                    setFilteredJobs([]);
                }
            } catch (err) {
                console.error("Error fetching jobs:", err);
                setError("Failed to load job postings");
                setJobs([]);
                setFilteredJobs([]);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, [token]);

    // Stats calculation
    const stats = {
        total: jobs.length,
        active: jobs.filter(j => j.status === "active").length,
        completed: jobs.filter(j => j.status === "completed").length,
        cancelled: jobs.filter(j => j.status === "cancelled").length,
        totalApplicants: jobs.reduce((sum, j) => sum + (j.applicants || 0), 0)
    };

    // Unique departments for filter
    const departments = [...new Set(jobs.map(j => j.department))];

    // Filter jobs
    useEffect(() => {
        let result = [...jobs];

        // Search filter
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            result = result.filter(j =>
                j.title?.toLowerCase().includes(searchLower) ||
                j.department?.toLowerCase().includes(searchLower) ||
                j.location?.toLowerCase().includes(searchLower) ||
                j.skills?.some(s => s.toLowerCase().includes(searchLower))
            );
        }

        // Status filter
        if (filters.status !== "all") {
            result = result.filter(j => j.status === filters.status);
        }

        // Type filter
        if (filters.type !== "all") {
            result = result.filter(j => j.type === filters.type);
        }

        // Department filter
        if (filters.department !== "all") {
            result = result.filter(j => j.department === filters.department);
        }

        // Sorting
        switch (filters.sortBy) {
            case "date":
                result.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
                break;
            case "applicants":
                result.sort((a, b) => (b.applicants || 0) - (a.applicants || 0));
                break;
            case "title":
                result.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
                break;
            default:
                break;
        }

        setFilteredJobs(result);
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

        [statsRef, filtersRef, listRef].forEach((ref) => {
            if (ref.current) observer.observe(ref.current);
        });

        return () => observer.disconnect();
    }, []);

    const handleStatusChange = async (jobId, newStatus) => {
        setJobs(prev =>
            prev.map(j => j.id === jobId ? { ...j, status: newStatus } : j)
        );
        await changeJobStatus(jobId, newStatus, token);
    };

    const handleDelete = async (jobId) => {
            try{
                setJobs(prev => prev.filter(j => j.id !== jobId));
               const res =  await deleteJob(jobId, token);
               console.log(res);
            }catch(error){
                console.log(error);
            };
    };

    return (
        <div className={styles.page}>
            <Header role="employer" />
            <main className={styles.main}>
                <div className={styles.container}>
                    {/* Page Header */}
                    <div className={styles.pageHeader}>
                        <div className={styles.headerContent}>
                            <h1 className={styles.pageTitle}>
                                <FiBriefcase className={styles.titleIcon} />
                                Job Postings
                            </h1>
                            <p className={styles.pageSubtitle}>
                                Manage your job listings and track applications
                            </p>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className={styles.statsGrid} ref={statsRef}>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon}>
                                <FiBriefcase />
                            </div>
                            <div className={styles.statContent}>
                                <span className={styles.statValue}>{stats.total}</span>
                                <span className={styles.statLabel}>Total Jobs</span>
                            </div>
                            <div className={styles.statTrend}>
                                <FiTrendingUp />
                                <span>+{stats.total}</span>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={`${styles.statIcon} ${styles.activeIcon}`}>
                                <FiCheckCircle />
                            </div>
                            <div className={styles.statContent}>
                                <span className={styles.statValue}>{stats.active}</span>
                                <span className={styles.statLabel}>Active Jobs</span>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={`${styles.statIcon} ${styles.pausedIcon}`}>
                                <FiCheckCircle />
                            </div>
                            <div className={styles.statContent}>
                                <span className={styles.statValue}>{stats.completed}</span>
                                <span className={styles.statLabel}>Completed</span>
                            </div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={`${styles.statIcon} ${styles.closedIcon}`}>
                                <FiXCircle />
                            </div>
                            <div className={styles.statContent}>
                                <span className={styles.statValue}>{stats.cancelled}</span>
                                <span className={styles.statLabel}>Cancelled</span>
                            </div>
                        </div>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className={styles.loadingState}>
                            <div className={styles.spinner}></div>
                            <p>Loading job postings...</p>
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <div className={styles.errorState}>
                            <FiXCircle />
                            <p>{error}</p>
                        </div>
                    )}
                    {/* Filters Section */}
                    {!loading && !error && (
                        <>
                            <div ref={filtersRef} className={styles.filtersWrapper}>
                                <JobPostingsFilters
                                    filters={filters}
                                    setFilters={setFilters}
                                    departments={departments}
                                    viewMode={viewMode}
                                    setViewMode={setViewMode}
                                    totalCount={filteredJobs.length}
                                />
                            </div>

                            {/* Job Postings List */}
                            <div ref={listRef} className={styles.listWrapper}>
                                {filteredJobs.length > 0 ? (
                                    <JobPostingsList
                                        jobs={filteredJobs}
                                        onStatusChange={handleStatusChange}
                                        onDelete={handleDelete}
                                        viewMode={viewMode}
                                    />
                                ) : (
                                    <div className={styles.emptyState}>
                                        <FiBriefcase />
                                        <h3>No job postings found</h3>
                                        <p>Create your first job posting to get started</p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}