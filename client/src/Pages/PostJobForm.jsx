import React, { useState } from 'react';
import styles from './PostJobForm.module.css';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import { createJob } from '../services/JobService';
import useAuth from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
const PostJobForm = () => {
  const [formData, setFormData] = useState({
    jobTitle: '',
    location: '',
    jobDescription: '',
    jobRequirements: '',
    companyName: '',
    skills: ['React.js', 'Node.js'],
    salaryRange: '',
    employmentType: 'fullTime',
    benefits: {
      healthInsurance: true,
      paidTimeOff: true,
      remoteWork: false,
      stockOptions: false,
      retirement401k: false,
      gymMembership: false
    }
  });
  const navigate = useNavigate();
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBenefitChange = (benefit) => {
    setFormData(prev => ({
      ...prev,
      benefits: {
        ...prev.benefits,
        [benefit]: !prev.benefits[benefit]
      }
    }));
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const {auth} = useAuth({});
  const handlePublishJob = async () => {
    const res = await createJob(formData , auth.accessToken);
    navigate('/job-postings')
  };

  return (
    <>
    <Header />
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Create a New Job Listing</h1>
        <div className={styles.headerActions}>
          <button className={styles.publishButton} onClick={handlePublishJob}>
            Publish Job
          </button>
        </div>
      </div>

      <div className={styles.progressContainer}>
        <div className={styles.progressText}>25% completed</div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill}></div>
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.formSection}>
          <div className={styles.jobDetailsSection}>
            <h2>Job Details</h2>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <div className={styles.formGroup}>
                <label>Company Name</label>
                <input
                  type="text"
                  name="companyName"
                  placeholder="e.g. Acme Corp"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  className={styles.input}
                />
              </div>
                <label>Job Title</label>
                <input
                  type="text"
                  name="jobTitle"
                  placeholder="e.g. Senior Software Engineer"
                  value={formData.jobTitle}
                  onChange={handleInputChange}
                  className={styles.input}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  placeholder="e.g. San Francisco, CA"
                  value={formData.location}
                  onChange={handleInputChange}
                  className={styles.input}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Experience</label>
                <input
                  type="text"
                  name="experience"
                  placeholder="e.g. 5 years"
                  value={formData.experience}
                  onChange={handleInputChange}
                  className={styles.input}
                />
              </div>
            </div>
          </div>

          <div className={styles.responsibilitiesSection}>
            <h2>Responsibilities & Requirements</h2>
            <div className={styles.formGroup}>
              <label>Job Description</label>
              <textarea
                name="jobDescription"
                placeholder="Enter the job description here. You can use basic formatting like bullet points and paragraphs to organize your content."
                value={formData.jobDescription}
                onChange={handleInputChange}
                className={styles.textarea}
                rows={6}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Job Requirements</label>
              <textarea
                name="jobRequirements"
                placeholder="List the key requirements and qualifications for the job"
                value={formData.jobRequirements}
                onChange={handleInputChange}
                className={styles.textarea}
                rows={4}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Skills Required</label>
              <div className={styles.skillsContainer}>
                {formData.skills.map((skill, index) => (
                  <div key={index} className={styles.skillTag}>
                    {skill}
                    <button
                      type="button"
                      className={styles.removeSkill}
                      onClick={() => removeSkill(skill)}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <input
                  type="text"
                  placeholder="Add a skill and press Enter"
                  className={styles.skillInput}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.target.value.trim()) {
                      e.preventDefault();
                      const value = e.target.value.trim();
                      setFormData(prev => ({
                        ...prev,
                        skills: [...prev.skills, value]
                      }));
                      e.target.value = '';
                    }
                  }}
                />
              </div>
            </div>
          </div>

          <div className={styles.compensationSection}>
            <h2>Benefits & Compensation</h2>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Salary Range</label>
                <input
                  type="text"
                  name="salaryRange"
                  placeholder="e.g. $120,000 - $180,000"
                  value={formData.salaryRange}
                  onChange={handleInputChange}
                  className={styles.input}
                />
                <small className={styles.helpText}>
                  Including a salary range can increase the applicant quality.
                </small>
              </div>
              <div className={styles.formGroup}>
                <label>Employment Type</label>
                <div className={styles.radioGroup}>
                  <div className={styles.radioOption}>
                    <input
                      type="radio"
                      id="full-time"
                      name="employmentType"
                      value="fullTime"
                      checked={formData.employmentType === 'fullTime'}
                      onChange={handleInputChange}
                    />
                    <label htmlFor="full-time">Full-time</label>
                  </div>
                  <div className={styles.radioOption}>
                    <input
                      type="radio"
                      id="part-time"
                      name="employmentType"
                      value="partTime"
                      checked={formData.employmentType === 'partTime'}
                      onChange={handleInputChange}
                    />
                    <label htmlFor="part-time">Part-time</label>
                  </div>
                  <div className={styles.radioOption}>
                    <input
                      type="radio"
                      id="contract"
                      name="employmentType"
                      value="contract"
                      checked={formData.employmentType === 'contract'}
                      onChange={handleInputChange}
                    />
                    <label htmlFor="contract">Contract</label>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Benefits</label>
              <div className={styles.benefitsGrid}>
                <div className={styles.checkboxOption}>
                  <input
                    type="checkbox"
                    id="healthInsurance"
                    checked={formData.benefits.healthInsurance}
                    onChange={() => handleBenefitChange('healthInsurance')}
                  />
                  <label htmlFor="healthInsurance">Health Insurance</label>
                </div>
                <div className={styles.checkboxOption}>
                  <input
                    type="checkbox"
                    id="paidTimeOff"
                    checked={formData.benefits.paidTimeOff}
                    onChange={() => handleBenefitChange('paidTimeOff')}
                  />
                  <label htmlFor="paidTimeOff">Paid Time Off</label>
                </div>
                <div className={styles.checkboxOption}>
                  <input
                    type="checkbox"
                    id="retirement401k"
                    checked={formData.benefits.retirement401k}
                    onChange={() => handleBenefitChange('retirement401k')}
                  />
                  <label htmlFor="retirement401k">401(k)</label>
                </div>
                <div className={styles.checkboxOption}>
                  <input
                    type="checkbox"
                    id="remoteWork"
                    checked={formData.benefits.remoteWork}
                    onChange={() => handleBenefitChange('remoteWork')}
                  />
                  <label htmlFor="remoteWork">Remote Work</label>
                </div>
                <div className={styles.checkboxOption}>
                  <input
                    type="checkbox"
                    id="stockOptions"
                    checked={formData.benefits.stockOptions}
                    onChange={() => handleBenefitChange('stockOptions')}
                  />
                  <label htmlFor="stockOptions">Stock Options</label>
                </div>
                <div className={styles.checkboxOption}>
                  <input
                    type="checkbox"
                    id="gymMembership"
                    checked={formData.benefits.gymMembership}
                    onChange={() => handleBenefitChange('gymMembership')}
                  />
                  <label htmlFor="gymMembership">Gym Membership</label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.previewSection}>
          <div className={styles.previewHeader}>
            <h3>Job Listing Preview</h3>
          </div>

          <div className={styles.previewCard}>
            <h4>{formData.jobTitle}</h4>
            <div className={styles.previewDetails}>
              <div className={styles.previewItem}>
                <span className={styles.previewLabel}>📍 Location</span>
                <span>{formData.location}</span>
              </div>
              <div className={styles.previewItem}>
                <span className={styles.previewLabel}>💰 Salary</span>
                <span>{formData.salaryRange}</span>
              </div>
              <div className={styles.previewItem}>
                <span className={styles.previewLabel}>⏰ Type</span>
                <span>{formData.employmentType}</span>
              </div>
            </div>

            <div className={styles.previewDescription}>
              <h5>Description</h5>
              <p>
                {formData.jobDescription}
              </p>
            </div>

            <div className={styles.previewSkills}>
              <h5>Skills</h5>
              <div className={styles.previewSkillTags}>
                {formData.skills.map((skill, index) => (
                  <span key={index} className={styles.previewSkillTag}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.tipsCard}>
            <h4>Tips for a Great Job Post</h4>
            <ul className={styles.tipsList}>
              <li>
                <span className={styles.tipIcon}>💡</span>
                Use a clear and concise job title.
              </li>
              <li>
                <span className={styles.tipIcon}>🎯</span>
                Highlight the key responsibilities and day-to-day tasks.
              </li>
              <li>
                <span className={styles.tipIcon}>💰</span>
                Include a salary range to attract more relevant applicants.
              </li>
              <li>
                <span className={styles.tipIcon}>🏢</span>
                Showcase your company culture and benefits.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    <Footer />
    </>
  );
  
};

export default PostJobForm;
