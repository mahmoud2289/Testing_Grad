import { useState, useEffect, useMemo } from 'react';
import { FiTrendingUp, FiTrendingDown, FiPlay, FiUsers, FiCalendar, FiFileText, FiBriefcase, FiX, FiLoader } from 'react-icons/fi';
import './EmployerDashboardMain.css';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { getJobById } from '../../services/JobService';
import { getAllApplicants, getApplicantsPerJob } from '../../services/ApplicantsService';

export default function EmployerDashboardMain() {
    const [activeFilter, setActiveFilter] = useState('all');
    const [videoModal, setVideoModal] = useState({ isOpen: false, interview: null });
    const [loading, setLoading] = useState(true);
    const [jobs, setJobs] = useState([]);
    const [applicants, setApplicants] = useState([]);
    const navigateTo = useNavigate();
    const { auth } = useAuth();
    const token = auth?.accessToken;

    // Fetch jobs and applicants from backend
    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!token) {
                setLoading(false);
                return;
            }
            
            try {
                setLoading(true);
                
                // Fetch jobs
                const jobsData = await getJobById(token);
                
                if (jobsData && Array.isArray(jobsData)) {
                    // Fetch applicant counts for each job
                    const jobsWithCounts = await Promise.all(
                        jobsData.map(async (job) => {
                            try {
                                const jobApplicants = await getApplicantsPerJob(job._id, token);
                                const count = Array.isArray(jobApplicants) ? jobApplicants.length : 0;
                                return {
                                    id: job._id,
                                    title: job.jobTitle,
                                    department: 'General',
                                    applicants: count,
                                    status: job.jobStatus === 'active' ? 'Active' : 
                                           job.jobStatus === 'completed' ? 'Closed' : 'Paused'
                                };
                            } catch {
                                return {
                                    id: job._id,
                                    title: job.jobTitle,
                                    department: 'General',
                                    applicants: 0,
                                    status: job.jobStatus === 'active' ? 'Active' : 
                                           job.jobStatus === 'completed' ? 'Closed' : 'Paused'
                                };
                            }
                        })
                    );
                    setJobs(jobsWithCounts);
                }
                
                // Fetch all applicants
                const applicantsData = await getAllApplicants(token);
                if (applicantsData && Array.isArray(applicantsData)) {
                    setApplicants(applicantsData);
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [token]);

    // Calculate stats from real data
    const stats = useMemo(() => {
        const totalApplicants = applicants.length;
        const interviewCount = applicants.filter(a => 
            a.applicationStatus === 'interview' || a.interview?.videoUrl
        ).length;
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const newApplicantsCount = applicants.filter(a => {
            const createdAt = new Date(a.createdAt);
            return createdAt >= yesterday;
        }).length;
        const jobsFilled = applicants.filter(a => a.applicationStatus === 'accepted').length;
        
        return [
            { title: 'Total Applicants', value: totalApplicants.toString(), change: '', positive: true, icon: FiUsers },
            { title: 'Interviews Scheduled', value: interviewCount.toString(), change: '', positive: true, icon: FiCalendar },
            { title: 'New Applicants (24h)', value: newApplicantsCount.toString(), change: '', positive: newApplicantsCount > 0, icon: FiFileText },
            { title: 'Jobs Filled', value: jobsFilled.toString(), change: '', positive: true, icon: FiBriefcase }
        ];
    }, [applicants]);

    // Transform applicants for display
    const newApplicantsList = useMemo(() => {
        return applicants
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5)
            .map(app => ({
                name: app.user?.fullName || 'Unknown',
                position: `Applied for ${app.job?.jobTitle || 'Position'}`,
                time: new Date(app.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
                avatar: (app.user?.fullName || 'UN').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
                score: app.quiz?.totalQuizScore || app.interview?.totalScore || 0
            }));
    }, [applicants]);

    // Transform applicants with interview videos for playback section
    const interviewPlaybacks = useMemo(() => {
        return applicants
            .filter(app => app.interview?.videoUrl)
            .slice(0, 5)
            .map(app => ({
                name: app.user?.fullName || 'Unknown',
                date: new Date(app.updatedAt || app.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
                avatar: (app.user?.fullName || 'UN').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
                videoUrl: app.interview?.videoUrl
            }));
    }, [applicants]);

    // Calculate AI score distribution from real applicant scores
    const aiScoreData = useMemo(() => {
        const ranges = [
            { range: '0-20', count: 0 },
            { range: '21-40', count: 0 },
            { range: '41-60', count: 0 },
            { range: '61-80', count: 0 },
            { range: '81-100', count: 0 }
        ];
        
        applicants.forEach(app => {
            const score = app.quiz?.totalQuizScore || app.interview?.totalScore || 0;
            if (score <= 20) ranges[0].count++;
            else if (score <= 40) ranges[1].count++;
            else if (score <= 60) ranges[2].count++;
            else if (score <= 80) ranges[3].count++;
            else ranges[4].count++;
        });
        
        return ranges;
    }, [applicants]);

    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'active': return 'status-active';
            case 'paused': return 'status-paused';
            case 'closed': return 'status-closed';
            default: return 'status-default';
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return 'score-high';
        if (score >= 60) return 'score-medium';
        return 'score-low';
    };

    const openVideoModal = (interview) => {
        setVideoModal({ isOpen: true, interview });
    };

    const closeVideoModal = () => {
        setVideoModal({ isOpen: false, interview: null });
    };

    return (
        <div className="employer-dashboard">
            <div className="dashboard-header">
                <h1>Employer Dashboard</h1>
            </div>

            {loading ? (
                <div className="loading-state">
                    <FiLoader className="loading-spinner" />
                    <p>Loading dashboard data...</p>
                </div>
            ) : (
            <>
            {/* Stats Cards */}
            <div className="stats-grid">
                {stats.map((stat, index) => {
                    const IconComponent = stat.icon;
                    return (
                        <div key={index} className="stat-card">
                            <div className="stat-header">
                                <div className="stat-icon">
                                    <IconComponent />
                                </div>
                                <span className="stat-title">{stat.title}</span>
                            </div>
                            <div className="stat-value">{stat.value}</div>
                            {stat.change && (
                                <div className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                                    {stat.positive ? <FiTrendingUp /> : <FiTrendingDown />}
                                    {stat.change}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="dashboard-content">
                <div className="left-column">
                    {/* Active Job Postings */}
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h3>Active Job Postings</h3>
                        </div>
                        <div className="table-container">
                            {jobs.length === 0 ? (
                                <div className="empty-state">
                                    <FiBriefcase />
                                    <p>No job postings yet</p>
                                </div>
                            ) : (
                            <table className="job-postings-table">
                                <thead>
                                    <tr>
                                        <th>Job Title</th>
                                        <th>Department</th>
                                        <th>Applicants</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {jobs.slice(0, 5).map((job, index) => (
                                        <tr key={job.id || index}>
                                            <td className="job-title">{job.title}</td>
                                            <td>{job.department}</td>
                                            <td>{job.applicants}</td>
                                            <td>
                                                <span className={`status-badge ${getStatusColor(job.status)}`}>
                                                    {job.status}
                                                </span>
                                            </td>
                                            <td>
                                                <button className="details-btn" onClick={() => navigateTo(`/applicants?id=${job.id}`)}>Details</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            )}
                        </div>
                    </div>

                    {/* Recent Interview Playbacks */}
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h3>Recent Interview Playbacks</h3>
                        </div>
                        <div className="playbacks-list">
                            {interviewPlaybacks.length === 0 ? (
                                <div className="empty-state">
                                    <FiPlay />
                                    <p>No interview recordings yet</p>
                                </div>
                            ) : (
                                interviewPlaybacks.map((interview, index) => (
                                    <div key={index} className="playback-item">
                                        <div className="playback-info">
                                            <div className="avatar">{interview.avatar}</div>
                                            <div className="playback-details">
                                                <div className="candidate-name">{interview.name}</div>
                                                <div className="interview-date">{interview.date}</div>
                                            </div>
                                        </div>
                                        <button className="play-btn" onClick={() => openVideoModal(interview)}>
                                            <FiPlay /> Play
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="right-column">
                    {/* New Applicants */}
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h3>New Applicants</h3>
                        </div>
                        <div className="applicants-list">
                            {newApplicantsList.length === 0 ? (
                                <div className="empty-state">
                                    <FiUsers />
                                    <p>No applicants yet</p>
                                </div>
                            ) : (
                                newApplicantsList.map((applicant, index) => (
                                    <div key={index} className="applicant-item">
                                        <div className="applicant-info">
                                            <div className="avatar">{applicant.avatar}</div>
                                            <div className="applicant-details">
                                                <div className="applicant-name">{applicant.name}</div>
                                                <div className="application-info">{applicant.position}</div>
                                                <div className={`ai-score ${getScoreColor(applicant.score)}`}>
                                                    AI Score: {applicant.score}/100
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                            <button className="view-all-btn" onClick={()=>{navigateTo('/applicants')}}>View All Applicants</button>
                        </div>
                    </div>
                    {/* AI Score Distribution */}
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h3>AI Score Distribution</h3>
                        </div>
                        <div className="chart-container">
                            <div className="bar-chart">
                                {aiScoreData.map((data, index) => (
                                    <div key={index} className="bar-item">
                                        <div 
                                            className="bar" 
                                            style={{ height: `${(data.count / Math.max(...aiScoreData.map(d => d.count))) * 100}%` }}
                                        ></div>
                                        <div className="bar-label">{data.range}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Manual Score Override */}
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h3>Manual Score Override</h3>
                        </div>
                        <div className="override-content">
                            <p>In an applicant's detailed view, you can manually adjust AI-generated scores to reflect your own evaluation.</p>
                            <button className="learn-more-btn">Learn More</button>
                        </div>
                    </div>
                </div>
            </div>
            </>
            )}

            {/* Video Modal */}
            {videoModal.isOpen && (
                <div className="video-modal-overlay" onClick={closeVideoModal}>
                    <div className="video-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="video-modal-header">
                            <div className="video-modal-info">
                                <div className="avatar">{videoModal.interview?.avatar}</div>
                                <div>
                                    <h3>{videoModal.interview?.name}</h3>
                                    <span>Interview from {videoModal.interview?.date}</span>
                                </div>
                            </div>
                            <button className="video-modal-close" onClick={closeVideoModal}>
                                <FiX />
                            </button>
                        </div>
                        <div className="video-modal-content">
                            <iframe
                                width="100%"
                                height="100%"
                                src={`${videoModal.interview?.videoUrl}?autoplay=1`}
                                title="Interview Video"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}