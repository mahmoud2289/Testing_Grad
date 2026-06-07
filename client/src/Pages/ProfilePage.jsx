import { FiUpload, FiFileText, FiDownload, FiPlus } from "react-icons/fi";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import SectionCard from "../components/common/SectionCard";
import ProfileHeader from "../components/Profile/ProfileHeader";
import ProfileCompletionBar from "../components/Profile/profileCompletionBar";
import styles from "./ProfilePage.module.css";
import { getResumeInfo } from "../services/ResumeService";
import { useAuth } from "../hooks/useAuth";
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getResumeInfoById } from "../services/ResumeService";
// Helper function to format date
const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
};

// Helper function to calculate profile completion
const calculateProfileCompletion = (user) => {
    if (!user) return 0;
    let completed = 0;
    const total = 5;
    
    if (user.fullName) completed++;
    if (user.email) completed++;
    if (user.resume?.url) completed++;
    if (user.resume?.parsedResume?.experience?.length > 0) completed++;
    if (user.resume?.parsedResume?.education?.length > 0) completed++;
    
    return Math.round((completed / total) * 100);
};

export default function ProfilePage() {
    const [userInformation, setUserInformation] = useState(null);
    const [loading, setLoading] = useState(true);
    const { auth } = useAuth();
    const id = useLocation().pathname.split("/").pop();
    const token = auth?.accessToken;

    useEffect(() => {
        const fetchData = async () => {
            try {
                let data = {};
                console.log("Fetching user info for ID:", id);
                if (id === "myProfile") {
                    data = await getResumeInfo(token);
                    setLoading(true);
                    console.log("Fetched User Data:", data);
                }else{
                    data = await getResumeInfoById(id, token);
                    setLoading(true);
                    console.log("Fetched User Data:", data);
                }
                console.log("Fetched User Data:", data);
                setUserInformation(data.user || data.candidateInfo);
            } catch (error) {
                console.error("Error fetching user info:", error);
            } finally {
                setLoading(false);
            }
        };
        if (token) {
            fetchData();
        }
    }, [token, id]);
    console.log("User Information:", userInformation);
    // Extract data from userInformation
    const parsedResume = userInformation?.resume?.parsedResume;
    
    const personalInformation = [
        { label: "Full Name", value: userInformation?.fullName || "N/A" },
        { label: "Email Status", value: userInformation?.emailStatus === "verified" ? "Verified ✓" : "Not Verified" },
        { label: "Role", value: userInformation?.role ? userInformation.role.charAt(0).toUpperCase() + userInformation.role.slice(1) : "N/A" },
        { label: "Member Since", value: formatDate(userInformation?.createdAt) }
    ];

    const contactDetails = [
        { label: "Email Address", value: userInformation?.email || "N/A" },
        { label: "Phone Number", value: parsedResume?.contact?.phone || "N/A" },
        { label: "LinkedIn", value: parsedResume?.contact?.linkedin || "N/A" },
        { label: "Website", value: parsedResume?.contact?.website || "N/A" }
    ];

    const experiences = parsedResume?.experience?.map((exp) => ({
        role: exp.title || exp.role || "Position",
        company: exp.company || "Company",
        duration: exp.duration || exp.date || "N/A",
        location: exp.location || "",
        responsibilities : exp.responsibilities || []
    })) || [];

    const education = parsedResume?.education?.map((edu) => ({
        school: edu.institution || edu.school || "Institution",
        degree: edu.degree || "Degree",
        duration: edu.duration || edu.date || edu.year || "N/A"
    })) || [];

    const skills = [
        ...(parsedResume?.skills?.technicalSkills || []),
        ...(parsedResume?.skills?.softSkills || [])
    ];

    const profileCompletion = calculateProfileCompletion(userInformation);
    const resumeUrl = userInformation?.resume?.url;
    const resumeFileName = resumeUrl ? resumeUrl.split("/").pop() : null;
    if (loading) {
        return (
            <div className={styles.pageWrapper}>
                <Header />
                <main className={styles.main}>
                    <div className={styles.container}>
                        <p>Loading profile...</p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }
    return (
        <div className={styles.pageWrapper}>
            <Header />

            <main className={styles.main}>
                <div className={styles.container}>
                    <SectionCard additionalStyles={styles.card}>
                        <ProfileHeader userName={userInformation.fullName} resumeUrl={resumeUrl} />
                    </SectionCard>

                    <SectionCard
                        additionalStyles={`${styles.card} ${styles.progressCard}`}
                        title="Profile Completeness"
                        actionSlot={<span className={styles.progressValue}>{profileCompletion}%</span>}
                    >
                        <p className={styles.sectionSubtitle}>Complete your profile to stand out to recruiters</p>
                        <ProfileCompletionBar completionPercentage={profileCompletion} />
                    </SectionCard>

                    <SectionCard
                        additionalStyles={styles.card}
                        title="Personal Information"
                        actionLabel="Edit"
                        onAction={() => {}}
                    >
                        <div className={styles.infoGrid}>
                            {personalInformation.map((item) => (
                                <div key={item.label} className={styles.infoItem}>
                                    <span className={styles.infoLabel}>{item.label}</span>
                                    <p className={styles.infoValue}>{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    <SectionCard
                        additionalStyles={styles.card}
                        title="Contact Details"
                        actionLabel="Edit"
                        onAction={() => {}}
                    >
                        <div className={styles.infoGrid}>
                            {contactDetails.map((item) => (
                                <div key={item.label} className={styles.infoItem}>
                                    <span className={styles.infoLabel}>{item.label}</span>
                                    <p className={styles.infoValue}>{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    <SectionCard
                        additionalStyles={styles.card}
                        title="Resume"
                        actionSlot={(
                            <button className={styles.linkButton} type="button">
                                <FiUpload /> Update
                            </button>
                        )}
                    >
                        {!resumeUrl ? (
                            <div className={styles.resumeDropzone}>
                                <div className={styles.resumeIcon}>
                                    <FiUpload />
                                </div>
                                <p className={styles.resumeTitle}>Drag &amp; drop your resume here</p>
                                <span className={styles.resumeDivider}>or</span>
                                <button className={styles.secondaryButton}>Upload File</button>
                                <p className={styles.resumeHint}>PDF, DOC, DOCX up to 5MB</p>
                            </div>
                        ) : (
                            <div className={styles.resumeFile}>
                                <div className={styles.fileInfo}>
                                    <FiFileText />
                                    <span>{resumeFileName || "Resume.pdf"}</span>
                                </div>
                                <a 
                                    href={resumeUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className={styles.iconButton} 
                                    aria-label="Download resume"
                                    
                                >
                                    <FiDownload />
                                </a>
                            </div>
                        )}
                    </SectionCard>

                    <SectionCard
                        additionalStyles={styles.card}
                        title="Experience"
                        actionSlot={(
                            <button className={styles.linkButton} type="button">
                                <FiPlus /> Add Experience
                            </button>
                        )}
                    >
                        <div className={styles.verticalStack}>
                            {experiences.length > 0 ? (
                                experiences.map((item, index) => (
                                    <div key={`${item.role}-${index}`} className={styles.timelineItem}>
                                        <h3 className={styles.timelineTitle}>{item.role}</h3>
                                        <p className={styles.timelineSubtitle}>{item.company}</p>
                                        <p className={styles.timelineMeta}>{item.responsibilities && item.responsibilities.join(", ")}</p>
                                    </div>
                                ))
                            ) : (
                                <p className={styles.emptyMessage}>No experience added yet</p>
                            )}
                        </div>
                    </SectionCard>

                    <SectionCard
                        additionalStyles={styles.card}
                        title="Education"
                        actionSlot={(
                            <button className={styles.linkButton} type="button">
                                <FiPlus /> Add Education
                            </button>
                        )}
                    >
                        <div className={styles.verticalStack}>
                            {education.length > 0 ? (
                                education.map((item, index) => (
                                    <div key={`${item.school}-${index}`} className={styles.timelineItem}>
                                        <h3 className={styles.timelineTitle}>{item.school}</h3>
                                        <p className={styles.timelineSubtitle}>{item.degree}</p>
                                        <p className={styles.timelineMeta}>{item.duration}</p>
                                    </div>
                                ))
                            ) : (
                                <p className={styles.emptyMessage}>No education added yet</p>
                            )}
                        </div>
                    </SectionCard>

                    <SectionCard
                        additionalStyles={styles.card}
                        title="Skills"
                        actionLabel="Edit"
                        onAction={() => {}}
                    >
                        <div className={styles.skillList}>
                            {skills.length > 0 ? (
                                skills.map((skill, index) => (
                                    <span key={`${skill}-${index}`} className={styles.skillTag}>{skill}</span>
                                ))
                            ) : (
                                <p className={styles.emptyMessage}>No skills added yet</p>
                            )}
                        </div>
                    </SectionCard>

                    <div className={styles.formActions}>
                        <button className={styles.ghostButton}>Cancel</button>
                        <button className={styles.primaryButton}>Save Changes</button>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}