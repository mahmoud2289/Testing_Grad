import ApplicationHeader from "./applicationHeader";
import ApplicationItem from "./applicationItem";
import styles from "./ApplicationComplete.module.css";
import { useState, useEffect } from "react";
import { getApplications } from "../../../services/ApplicantService";
import useAuth from "../../../hooks/useAuth";
import { FiBriefcase, FiLoader } from "react-icons/fi";

// Map backend status to display info
const getStatusInfo = (status, rejectionReason) => {
    const statusMap = {
        quiz: { label: "Assessment Pending", tone: "pending" },
        interview: { label: "Interview Stage", tone: "interview" },
        accepted: { label: "Accepted", tone: "accepted" },
        offer_sent: { label: "Offer Sent", tone: "offer" },
        hired: { label: "Hired", tone: "hired" },
        rejected: { 
            label: rejectionReason ? `Rejected: ${rejectionReason}` : "Rejected", 
            tone: "rejected" 
        },
        pending: { label: "Under Review", tone: "pending" },
        completed: { label: "Completed", tone: "completed" }
    };
    return statusMap[status] || { label: status, tone: "default" };
};

// Determine at which stage the rejection occurred based on rejectionReason and application data
const getRejectionStage = (app) => {
    const rejectionReason = app.rejectionReason?.toLowerCase() || "";
    
    // Check if interview data exists and has been evaluated
    if (app.interview?.evaluationStatus === "ready" || 
        rejectionReason.includes("interview") ||
        (app.interview?.totalScore !== undefined && app.interview?.totalScore < 70)) {
        return "interview";
    }
    
    // Check if quiz data exists and has been evaluated
    if (app.quiz?.evaluationStatus === "ready" || 
        rejectionReason.includes("quiz") ||
        rejectionReason.includes("cheating") ||
        (app.quiz?.totalQuizScore !== undefined && app.quiz?.totalQuizScore < 70)) {
        return "quiz";
    }
    
    // Default to quiz stage if we can't determine
    return "quiz";
};

// Generate progress steps based on application status
const getProgressSteps = (status, rejectionStage = "quiz") => {
    const steps = [
        { label: "CV Screening", state: "completed" },
        { label: "Exams", state: "upcoming" },
        { label: "Interview", state: "upcoming" },
        { label: "Final Decision", state: "upcoming" }
    ];

    switch (status) {
        case "quiz":
            steps[1].state = "current";
            break;
        case "interview":
            steps[1].state = "completed";
            steps[2].state = "current";
            break;
        case "accepted":
            steps[1].state = "completed";
            steps[2].state = "completed";
            steps[3].state = "completed";
            break;
        case "offerSent":
            steps[1].state = "completed";
            steps[2].state = "completed";
            steps[3].state = "current";
            break;
        case "hired":
            steps[1].state = "completed";
            steps[2].state = "completed";
            steps[3].state = "completed";
            break;
        case "rejected":
            // Determine which step failed based on rejection stage
            if (rejectionStage === "interview") {
                steps[1].state = "completed";
                steps[2].state = "failed";
            } else {
                // Default to quiz/exam stage
                steps[1].state = "failed";
            }
            break;
        case "completed":
            steps[1].state = "completed";
            steps[2].state = "completed";
            steps[3].state = "completed";
            break;
        default:
            break;
    }

    return steps;
};

// Get actions based on status
const getActions = (status, questionsStatus, quizEvaluationStatus) => {
    switch (status) {
        case "quiz":
            // Check if quiz evaluation is pending (quiz taken, waiting for results)
            if (quizEvaluationStatus === "pending") {
                return {
                    primaryAction: "Evaluation Pending",
                    primaryDisabled: true,
                    secondaryAction: null,
                    tertiaryAction: null
                };
            }
            return {
                primaryAction: "Start Assessment",
                primaryDisabled: false,
                secondaryAction: null,
                tertiaryAction: "Withdraw Application"
            };
        case "interview":
            return {
                primaryAction: "Start Interview",
                primaryDisabled: false,
                secondaryAction: null,
                tertiaryAction: "Withdraw Application"
            };
        case "accepted":
            return {
                primaryAction: null,
                primaryDisabled: false,
                secondaryAction: "Contact Employer",
                tertiaryAction: null
            };
        case "offerSent":
            return {
                primaryAction: "View Contract",
                primaryDisabled: false,
                secondaryAction: null,
                tertiaryAction: null
            };
        case "hired":
            return {
                primaryAction: "View Contract",
                primaryDisabled: false,
                secondaryAction: "Contact Employer",
                tertiaryAction: null
            };
        case "rejected":
            return {
                primaryAction: null,
                primaryDisabled: false,
                secondaryAction: "View Details",
                tertiaryAction: null
            };
        default:
            return {
                primaryAction: null,
                primaryDisabled: false,
                secondaryAction: "View Details",
                tertiaryAction: null
            };
    }
};

// Format date to readable string
const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
};

export default function ApplicationComplete() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { auth } = useAuth();
    const token = auth?.accessToken;

    useEffect(() => {
        const fetchApplications = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);
                const data = await getApplications(token);
                
                if (data && data.userApplications) {
                    // Transform backend data to UI format
                    const transformedApps = data.userApplications.map(app => {
                        const rejectionStage = app.applicationStatus === "rejected" ? getRejectionStage(app) : null;
                        const statusInfo = getStatusInfo(app.applicationStatus, app.rejectionReason);
                        const quizEvaluationStatus = app.quiz?.evaluationStatus;
                        const actions = getActions(app.applicationStatus, app.questionsStatus, quizEvaluationStatus);
                        
                        return {
                            id: app._id,
                            job: app.job?.jobTitle || "Unknown Position",
                            company: app.job?.companyName || "Unknown Company",
                            location: app.job?.location || "",
                            appliedOn: formatDate(app.createdAt),
                            status: statusInfo.label,
                            statusTone: statusInfo.tone,
                            applicationStatus: app.applicationStatus,
                            questionsStatus: app.questionsStatus,
                            quizEvaluationStatus: quizEvaluationStatus,
                            rejectionReason: app.rejectionReason || null,
                            rejectionStage: rejectionStage,
                            progress: getProgressSteps(app.applicationStatus, rejectionStage),
                            quiz : app.quiz || null,
                            interview: app.interview || null,
                            ...actions
                        };
                    });
                    setApplications(transformedApps);
                } else {
                    setApplications([]);
                }
            } catch (err) {
                console.error("Error fetching applications:", err);
                setError("Failed to load applications");
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, [token]);
    return (
        <div className={styles.page}>
            <ApplicationHeader count={applications.length} />
            
            {loading && (
                <div className={styles.loadingState}>
                    <div className={styles.spinner}>
                        <FiLoader />
                    </div>
                    <p>Loading your applications...</p>
                </div>
            )}

            {error && (
                <div className={styles.errorState}>
                    <p>{error}</p>
                    <button onClick={() => window.location.reload()}>
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && applications.length === 0 && (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>
                        <FiBriefcase />
                    </div>
                    <h3>No Applications Yet</h3>
                    <p>Start exploring jobs and submit your first application!</p>
                </div>
            )}

            {!loading && !error && applications.length > 0 && (
                <div className={styles.list}>
                    {applications.map((item) => (
                        <ApplicationItem key={item.id} {...item} />
                    ))}
                </div>
            )}
        </div>
    );
}
