import { useState } from "react";
import { FiMapPin } from "react-icons/fi";
import styles from "./PostJobForm.module.css";
import Button from "../components/common/Button";

export default function PostJobForm() {
    const [formData, setFormData] = useState({
        jobTitle: "Senior Software Engineer",
        location: "San Francisco, CA",
        description: "We are looking for a talented Senior Software Engineer to design, develop, and deploy software solutions...",
        requirements: "",
        skills: ["React.js", "Node.js"],
        skillInput: "",
        salaryMin: "$120,000",
        salaryMax: "$160,000",
        employmentType: "full-time",
        benefits: {
            healthInsurance: true,
            paidTimeOff: true,
            remoteWork: false,
            stockOptions: false,
            gymMembership: false
        }
    });

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleBenefitChange = (benefit, checked) => {
        setFormData(prev => ({
            ...prev,
            benefits: { ...prev.benefits, [benefit]: checked }
        }));
    };

    const addSkill = () => {
        if (formData.skillInput.trim() && !formData.skills.includes(formData.skillInput.trim())) {
            setFormData(prev => ({
                ...prev,
                skills: [...prev.skills, prev.skillInput.trim()],
                skillInput: ""
            }));
        }
    };

    const removeSkill = (skillToRemove) => {
        setFormData(prev => ({
            ...prev,
            skills: prev.skills.filter(skill => skill !== skillToRemove)
        }));
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addSkill();
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Create a New Job Listing</h1>
                <div className={styles.headerButtons}>
                    <Button variant="outline">Save as Draft</Button>
                    <Button>Publish Job</Button>
                </div>
            </div>

            <div className={styles.progressBar}>
                <div className={styles.progress}></div>
            </div>
            <div className={styles.progressText}>25% completed</div>

            <div className={styles.content}>
                <div className={styles.formContainer}>
                    <div className={styles.formSection}>
                        <h2>Job Details</h2>
                        
                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label>Job Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g., Senior Software Engineer"
                                    value={formData.jobTitle}
                                    onChange={(e) => handleInputChange("jobTitle", e.target.value)}
                                    className={styles.input}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Location</label>
                                <input
                                    type="text"
                                    placeholder="e.g., San Francisco, CA"
                                    value={formData.location}
                                    onChange={(e) => handleInputChange("location", e.target.value)}
                                    className={styles.input}
                                />
                            </div>
                        </div>

                        <h3>Responsibilities & Requirements</h3>
                        
                        <div className={styles.formGroup}>
                            <label>Job Description</label>
                            <textarea
                                placeholder="Enter the job description here. You can use basic formatting like bullets and numbered lists."
                                value={formData.description}
                                onChange={(e) => handleInputChange("description", e.target.value)}
                                className={styles.textarea}
                                rows="4"
                            />
                            <small>Make it clear and detailed for better applications.</small>
                        </div>

                        <div className={styles.formGroup}>
                            <label>Job Requirements</label>
                            <textarea
                                placeholder="List the key requirements and qualifications for the role..."
                                value={formData.requirements}
                                onChange={(e) => handleInputChange("requirements", e.target.value)}
                                className={styles.textarea}
                                rows="4"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Skills Required</label>
                            <div className={styles.skillsInput}>
                                <input
                                    type="text"
                                    placeholder="Add a new skill here, then press Enter"
                                    value={formData.skillInput}
                                    onChange={(e) => handleInputChange("skillInput", e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    className={styles.input}
                                />
                            </div>
                            <div className={styles.skillTags}>
                                {formData.skills.map((skill, index) => (
                                    <span key={index} className={styles.skillTag}>
                                        {skill}
                                        <button 
                                            onClick={() => removeSkill(skill)}
                                            className={styles.removeSkill}
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <h3>Benefits & Compensation</h3>
                        
                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label>Salary Range</label>
                                <div className={styles.salaryRange}>
                                    <input
                                        type="text"
                                        placeholder="e.g., $100,000"
                                        value={formData.salaryMin}
                                        onChange={(e) => handleInputChange("salaryMin", e.target.value)}
                                        className={styles.input}
                                    />
                                    <span>-</span>
                                    <input
                                        type="text"
                                        placeholder="e.g., $150,000"
                                        value={formData.salaryMax}
                                        onChange={(e) => handleInputChange("salaryMax", e.target.value)}
                                        className={styles.input}
                                    />
                                </div>
                                <small>Yearly salary range in USD ($50,000 - $300,000)</small>
                            </div>
                            
                            <div className={styles.formGroup}>
                                <label>Employment Type</label>
                                <div className={styles.radioGroup}>
                                    <label className={styles.radioLabel}>
                                        <input
                                            type="radio"
                                            name="employmentType"
                                            value="full-time"
                                            checked={formData.employmentType === "full-time"}
                                            onChange={(e) => handleInputChange("employmentType", e.target.value)}
                                        />
                                        Full-time
                                    </label>
                                    <label className={styles.radioLabel}>
                                        <input
                                            type="radio"
                                            name="employmentType"
                                            value="part-time"
                                            checked={formData.employmentType === "part-time"}
                                            onChange={(e) => handleInputChange("employmentType", e.target.value)}
                                        />
                                        Part-time
                                    </label>
                                    <label className={styles.radioLabel}>
                                        <input
                                            type="radio"
                                            name="employmentType"
                                            value="contract"
                                            checked={formData.employmentType === "contract"}
                                            onChange={(e) => handleInputChange("employmentType", e.target.value)}
                                        />
                                        Contract
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className={styles.formGroup}>
                            <label>Benefits</label>
                            <div className={styles.benefitsList}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={formData.benefits.healthInsurance}
                                        onChange={(e) => handleBenefitChange("healthInsurance", e.target.checked)}
                                    />
                                    Health Insurance
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={formData.benefits.paidTimeOff}
                                        onChange={(e) => handleBenefitChange("paidTimeOff", e.target.checked)}
                                    />
                                    Paid Time Off
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={formData.benefits.remoteWork}
                                        onChange={(e) => handleBenefitChange("remoteWork", e.target.checked)}
                                    />
                                    Remote Work
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={formData.benefits.stockOptions}
                                        onChange={(e) => handleBenefitChange("stockOptions", e.target.checked)}
                                    />
                                    401(k)
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={formData.benefits.gymMembership}
                                        onChange={(e) => handleBenefitChange("gymMembership", e.target.checked)}
                                    />
                                    Gym Membership
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.sidebar}>
                    <div className={styles.previewCard}>
                        <h3>Job Listing Preview</h3>
                        <div className={styles.jobPreview}>
                            <h4>{formData.jobTitle}</h4>
                            <p className={styles.company}>By Your Company</p>
                            <div className={styles.jobMeta}>
                                <span><FiMapPin /> {formData.location}</span>
                                <span>💼 {formData.salaryMin} - {formData.salaryMax}</span>
                                <span>⏰ {formData.employmentType}</span>
                            </div>
                            <div className={styles.previewDescription}>
                                <h5>Description</h5>
                                <p>{formData.description}</p>
                            </div>
                            <div className={styles.previewSkills}>
                                <h5>Skills</h5>
                                <div className={styles.skillTags}>
                                    {formData.skills.map((skill, index) => (
                                        <span key={index} className={styles.skillTag}>
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={styles.tipsCard}>
                        <h4>💡 Tips for a Great Job Post</h4>
                        <ul>
                            <li>Use a clear and concise job title.</li>
                            <li>Highlight the key responsibilities and day-to-day tasks.</li>
                            <li>Include a salary range to attract more applications.</li>
                            <li>Showcase your company culture and benefits.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}