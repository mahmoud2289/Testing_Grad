import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiArrowLeft, FiFileText } from 'react-icons/fi';
import Header from '../../Layout/Header';
import Footer from '../../Layout/Footer';
import {
  ContractHeader,
  ContractTerms,
  CompensationSection,
  LegalTermsSection,
  DocumentManagement,
  ActionBar
} from './components';
import styles from './InitiateContractMain.module.css';
import { useAuth } from '../../../hooks/useAuth';
import { getJobDetails } from '../../../services/JobService';
import { CreateContract } from '../../../services/Contract';
// Mock data - In production, these would come from API
const MOCK_DEPARTMENTS = [
  { value: 'engineering', label: 'Engineering' },
  { value: 'product', label: 'Product' },
  { value: 'design', label: 'Design' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'sales', label: 'Sales' },
  { value: 'hr', label: 'Human Resources' },
  { value: 'finance', label: 'Finance' },
  { value: 'operations', label: 'Operations' }
];

const MOCK_MANAGERS = [
  { value: 'john-doe', label: 'John Doe (Engineering Lead)' },
  { value: 'jane-smith', label: 'Jane Smith (Product Manager)' },
  { value: 'mike-johnson', label: 'Mike Johnson (Design Director)' },
  { value: 'sarah-wilson', label: 'Sarah Wilson (VP Engineering)' },
  { value: 'tom-brown', label: 'Tom Brown (CTO)' }
];

// Initial form state
const getInitialFormState = (candidateData, jobData = null) => ({
  // Header & Context
  candidateName: candidateData?.name || 'John Candidate',
  candidateEmail: candidateData?.email || 'john.candidate@email.com',
  candidateAvatar: candidateData?.avatar || null,
  positionTitle: jobData?.jobTitle || candidateData?.position || '',
  department: jobData?.department || candidateData?.department || '',
  reportingManager: '',

  // Core Contract Terms
  employmentType: jobData?.employmentType?.toLowerCase() || '',
  startDate: '',
  contractDuration: 'permanent',
  endDate: '',
  hasProbation: true,
  probationPeriod: '3 months',
  workLocation: jobData?.workType?.toLowerCase() || '',
  workAddress: jobData?.location || '',

  // Compensation
  baseSalary: jobData?.salary || '',
  currency: 'USD',
  frequency: 'yearly',
  signOnBonus: '',
  equity: '',
  benefits: {
    healthInsurance: true,
    paidTimeOff: true,
    retirement401k: false,
    gymMembership: false,
    remoteWork: jobData?.workType?.toLowerCase() === 'remote',
    stockOptions: false
  },
  customBenefits: '',

  // Legal Terms
  contractTemplate: 'standard-employment',
  customClauses: '',
  terminationNoticePeriod: '30',
  customNoticePeriod: '',
  nonCompeteClause: false,
  ndaRequired: true,
  equipmentReturnPolicy: '',

  // Documents
  attachments: [],

  // Signature
  employerSignature: ''
});

export default function InitiateContractMain() {
  const navigate = useNavigate();
  const location = useLocation();
  // Get candidate data from navigation state (passed from applicant list)
  const candidateData = location.state?.application || null;
  // jobData can be used later for pre-filling position info
  const [jobData, setJobData] = useState(null);
  const [isLoadingJob, setIsLoadingJob] = useState(true);
  const { auth } = useAuth();
  // Form state
  const [formData, setFormData] = useState(() => getInitialFormState(candidateData));
  const [isLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errors, setErrors] = useState({});

  // Fetch job data and update form
  useEffect(() => {
    const fetchJobData = async () => {
      if (!candidateData?.jobId || !auth?.accessToken) {
        setIsLoadingJob(false);
        return;
      }

      try {
        setIsLoadingJob(true);
        const response = await getJobDetails(candidateData.jobId, auth.accessToken);
        const job = response?.job || response;
        
        if (job) {
          setJobData(job);
          // Update form data with job information
          setFormData(prev => ({
            ...prev,
            positionTitle: job.jobTitle || prev.positionTitle,
            department: job.department || prev.department,
            employmentType: job.employmentType?.toLowerCase() || prev.employmentType,
            workLocation: job.workType?.toLowerCase() || prev.workLocation,
            workAddress: job.location || prev.workAddress,
            baseSalary: job.salary || prev.baseSalary,
            benefits: {
              ...prev.benefits,
              remoteWork: job.workType?.toLowerCase() === 'remote'
            }
          }));
        }
      } catch (error) {
        console.error('Error fetching job details:', error);
      } finally {
        setIsLoadingJob(false);
      }
    };

    fetchJobData();
  }, [auth?.accessToken, candidateData?.jobId]);


  // Generic input handler
  const handleInputChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when field is modified
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  }, [errors]);
  // Benefits handler
  const handleBenefitChange = useCallback((benefitId) => {
    setFormData(prev => ({
      ...prev,
      benefits: {
        ...prev.benefits,
        [benefitId]: !prev.benefits[benefitId]
      }
    }));
  }, []);

  // Attachments handlers
  const handleAttachmentAdd = useCallback((file) => {
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, file]
    }));
  }, []);

  const handleAttachmentRemove = useCallback((index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  }, []);
  const handleSaveDraft = async () => {
    setIsSaving(true);
    try {
      // Build contract draft data matching the backend schema
      const contractDraftData = {
        candidateId: candidateData?.userId,
        employerId: auth?.user?._id || auth?.user?.id,
        applicationId: candidateData?.id,
        position: {
          title: formData.positionTitle,
          department: formData.department,
          reportingManager: formData.reportingManager || null
        },
        contractTerms: {
          employmentType: formData.employmentType || null,
          startDate: formData.startDate ? new Date(formData.startDate) : null,
          contractDuration: formData.contractDuration,
          endDate: formData.endDate ? new Date(formData.endDate) : null,
          hasProbation: formData.hasProbation,
          probationPeriod: formData.hasProbation ? formData.probationPeriod : null,
          workLocation: formData.workLocation || null,
          workAddress: formData.workAddress || null
        },
        compensation: {
          baseSalary: formData.baseSalary ? Number(formData.baseSalary) : 0,
          currency: formData.currency.toUpperCase(),
          frequency: formData.frequency,
          signOnBonus: formData.signOnBonus ? Number(formData.signOnBonus) : 0,
          equity: formData.equity || null,
          benefits: {
            gymMembership: formData.benefits.gymMembership || false,
            healthInsurance: formData.benefits.healthInsurance || false,
            paidTimeOff: formData.benefits.paidTimeOff || false,
            remoteWork: formData.benefits.remoteWork || false,
            retirement401k: formData.benefits.retirement401k || false,
            stockOptions: formData.benefits.stockOptions || false
          },
          customBenefits: formData.customBenefits || null
        },
        legalTerms: {
          contractTemplate: formData.contractTemplate || 'standard-employment',
          customClauses: formData.customClauses || '',
          terminationNoticePeriod: formData.terminationNoticePeriod || '30',
          customNoticePeriod: formData.customNoticePeriod || null,
          nonCompeteClause: formData.nonCompeteClause || false,
          ndaRequired: formData.ndaRequired !== false,
          equipmentReturnPolicy: formData.equipmentReturnPolicy || null
        },
        files: formData.attachments,
        employerSignature: formData.employerSignature || '',
        contractStatus: 'pending'
      };

      console.log('Saving draft:', contractDraftData);
      
      // TODO: Implement actual save to API
      // const response = await saveContractDraft(contractDraftData, auth?.accessToken);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error saving draft:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendForSignature = async () => {
    setIsSending(true);
    try {
      const employmentTypeMap = {
        'full-time': 'fullTime',
        'part-time': 'partTime',
        'contract': 'contractor',
        'internship': 'intern',
        'fullTime': 'fullTime',
        'partTime': 'partTime',
        'contractor': 'contractor',
        'intern': 'intern'
      };
      const workLocationMap = {
        'remote': 'remote',
        'hybrid': 'hybrid',
        'on-site': 'onsite'
      };

      // Create FormData for multipart upload
      const formDataToSend = new FormData();

      // Append files
      if (formData.attachments && formData.attachments.length > 0) {
        formData.attachments.forEach((file) => {
          formDataToSend.append('files', file);
        });
      }

      // Create the contract data object (without files)
      const contractData = {
        position: {
          title: formData.positionTitle,
          department: formData.department,
          reportingManager: formData.reportingManager || ''
        },
        contractTerms: {
          employmentType: employmentTypeMap[formData.employmentType] || 'fullTime',
          startDate: formData.startDate,
          contractDuration: formData.contractDuration || 'permanent',
          endDate: formData.endDate || null,
          hasProbation: formData.hasProbation || false,
          probationPeriod: formData.hasProbation ? formData.probationPeriod : '',
          workLocation: workLocationMap[formData.workLocation] || 'onsite',
          workAddress: formData.workAddress || ''
        },
        compensation: {
          baseSalary: Number(formData.baseSalary) || 0,
          currency: (formData.currency || 'USD').toUpperCase(),
          frequency: formData.frequency || 'yearly',
          signOnBonus: formData.signOnBonus ? Number(formData.signOnBonus) : 0,
          equity: formData.equity || '',
          benefits: {
            gymMembership: formData.benefits?.gymMembership || false,
            healthInsurance: formData.benefits?.healthInsurance || false,
            paidTimeOff: formData.benefits?.paidTimeOff || false,
            remoteWork: formData.benefits?.remoteWork || false,
            retirement401k: formData.benefits?.retirement401k || false,
            stockOptions: formData.benefits?.stockOptions || false
          },
          customBenefits: formData.customBenefits || ''
        },
        legalTerms: {
          contractTemplate: formData.contractTemplate || 'standard-employment',
          customClauses: formData.customClauses || '',
          terminationNoticePeriod: formData.terminationNoticePeriod || '30',
          customNoticePeriod: formData.customNoticePeriod || '',
          nonCompeteClause: formData.nonCompeteClause || false,
          ndaRequired: formData.ndaRequired !== false,
          equipmentReturnPolicy: formData.equipmentReturnPolicy || ''
        }
      };

      // Append nested objects as JSON strings or individual fields
      formDataToSend.append('position', JSON.stringify(contractData.position));
      formDataToSend.append('contractTerms', JSON.stringify(contractData.contractTerms));
      formDataToSend.append('compensation', JSON.stringify(contractData.compensation));
      formDataToSend.append('legalTerms', JSON.stringify(contractData.legalTerms));

      console.log('Sending contract for signature');
      console.log('Application ID:', candidateData?.id);
      
      const response = await CreateContract(formDataToSend, candidateData?.id, auth?.accessToken);
      console.log('Contract response:', response);
      
      if (response.error) {
        return response.error;
      }
      
      navigate('/applicants');
    } catch (error) {
      console.error('Error sending contract:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  // Calculate form completion percentage
  const calculateProgress = () => {
    const requiredFields = [
      'positionTitle', 'department', 'reportingManager',
      'employmentType', 'startDate', 'workLocation', 'baseSalary'
    ];
    const filledFields = requiredFields.filter(field => formData[field]);
    return Math.round((filledFields.length / requiredFields.length) * 100);
  };

  return (
    <>
      <Header />
      <div className={styles.container}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <button className={styles.backButton} onClick={handleGoBack}>
            <FiArrowLeft />
            Back
          </button>
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <FiFileText />
            </div>
            <div>
              <h1 className={styles.pageTitle}>Initiate Contract</h1>
              <p className={styles.pageSubtitle}>
                Create and send an offer letter to your selected candidate
              </p>
            </div>
          </div>
          <div className={styles.progressIndicator}>
            <span className={styles.progressText}>{calculateProgress()}% completed</span>
            <div className={styles.progressBar}>
              <div 
                className={styles.progressFill} 
                style={{ width: `${calculateProgress()}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Form */}
        <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
          <div className={styles.formContent}>
            {/* Left Column - Main Sections */}
            <div className={styles.mainColumn}>
              <ContractHeader
                candidateName={formData.candidateName}
                candidateEmail={formData.candidateEmail}
                candidateAvatar={formData.candidateAvatar}
                positionTitle={formData.positionTitle}
                department={formData.department}
                reportingManager={formData.reportingManager}
                departments={MOCK_DEPARTMENTS}
                managers={MOCK_MANAGERS}
                onPositionChange={handleInputChange}
                onDepartmentChange={handleInputChange}
                onManagerChange={handleInputChange}
              />

              <ContractTerms
                employmentType={formData.employmentType}
                startDate={formData.startDate}
                contractDuration={formData.contractDuration}
                endDate={formData.endDate}
                probationPeriod={formData.probationPeriod}
                hasProbation={formData.hasProbation}
                workLocation={formData.workLocation}
                workAddress={formData.workAddress}
                onEmploymentTypeChange={handleInputChange}
                onStartDateChange={handleInputChange}
                onContractDurationChange={handleInputChange}
                onEndDateChange={handleInputChange}
                onProbationPeriodChange={handleInputChange}
                onHasProbationChange={handleInputChange}
                onWorkLocationChange={handleInputChange}
                onWorkAddressChange={handleInputChange}
              />

              <CompensationSection
                baseSalary={formData.baseSalary}
                currency={formData.currency}
                frequency={formData.frequency}
                signOnBonus={formData.signOnBonus}
                equity={formData.equity}
                benefits={formData.benefits}
                customBenefits={formData.customBenefits}
                onBaseSalaryChange={handleInputChange}
                onCurrencyChange={handleInputChange}
                onFrequencyChange={handleInputChange}
                onSignOnBonusChange={handleInputChange}
                onEquityChange={handleInputChange}
                onBenefitChange={handleBenefitChange}
                onCustomBenefitsChange={handleInputChange}
              />

              <LegalTermsSection
                contractTemplate={formData.contractTemplate}
                customClauses={formData.customClauses}
                terminationNoticePeriod={formData.terminationNoticePeriod}
                customNoticePeriod={formData.customNoticePeriod}
                nonCompeteClause={formData.nonCompeteClause}
                ndaRequired={formData.ndaRequired}
                equipmentReturnPolicy={formData.equipmentReturnPolicy}
                onTemplateChange={handleInputChange}
                onCustomClausesChange={handleInputChange}
                onNoticePeriodChange={handleInputChange}
                onCustomNoticePeriodChange={handleInputChange}
                onNonCompeteChange={handleInputChange}
                onNdaRequiredChange={handleInputChange}
                onEquipmentPolicyChange={handleInputChange}
              />

              <DocumentManagement
                attachments={formData.attachments}
                onAttachmentAdd={handleAttachmentAdd}
                onAttachmentRemove={handleAttachmentRemove}
              />
            </div>

            {/* Right Column - Preview & Summary */}
            <div className={styles.sideColumn}>
              <div className={styles.summaryCard}>
                <h3 className={styles.summaryTitle}>Contract Summary</h3>
                
                <div className={styles.summarySection}>
                  <span className={styles.summaryLabel}>Candidate</span>
                  <span className={styles.summaryValue}>{formData.candidateName}</span>
                </div>

                <div className={styles.summarySection}>
                  <span className={styles.summaryLabel}>Position</span>
                  <span className={styles.summaryValue}>
                    {formData.positionTitle || '—'}
                  </span>
                </div>

                <div className={styles.summarySection}>
                  <span className={styles.summaryLabel}>Employment Type</span>
                  <span className={styles.summaryValue}>
                    {formData.employmentType ? formData.employmentType.replace('-', ' ') : '—'}
                  </span>
                </div>

                <div className={styles.summarySection}>
                  <span className={styles.summaryLabel}>Start Date</span>
                  <span className={styles.summaryValue}>
                    {formData.startDate ? new Date(formData.startDate).toLocaleDateString() : '—'}
                  </span>
                </div>

                <div className={styles.summarySection}>
                  <span className={styles.summaryLabel}>Compensation</span>
                  <span className={styles.summaryValue}>
                    {formData.baseSalary 
                      ? `${formData.currency} ${Number(formData.baseSalary).toLocaleString()} / ${formData.frequency}`
                      : '—'}
                  </span>
                </div>

                <div className={styles.summarySection}>
                  <span className={styles.summaryLabel}>Work Location</span>
                  <span className={styles.summaryValue}>
                    {formData.workLocation ? formData.workLocation.replace('-', ' ') : '—'}
                  </span>
                </div>

                <div className={styles.summaryDivider} />

                <div className={styles.summarySection}>
                  <span className={styles.summaryLabel}>Benefits</span>
                  <span className={styles.summaryValue}>
                    {Object.values(formData.benefits).filter(Boolean).length} selected
                  </span>
                </div>

                <div className={styles.summarySection}>
                  <span className={styles.summaryLabel}>Attachments</span>
                  <span className={styles.summaryValue}>
                    {formData.attachments.length} files
                  </span>
                </div>
              </div>

              <div className={styles.tipsCard}>
                <h4 className={styles.tipsTitle}>💡 Tips</h4>
                <ul className={styles.tipsList}>
                  <li>Double-check salary and benefits before sending</li>
                  <li>Preview the PDF to see what the candidate will receive</li>
                  <li>Save as draft if you need HR/Finance approval first</li>
                  <li>Attach any relevant company policies</li>
                </ul>
              </div>
            </div>
          </div>
        </form>

        {/* Action Bar */}
        <ActionBar
          onSaveDraft={handleSaveDraft}
          onSendForSignature={handleSendForSignature}
          isLoading={isLoading}
          isSaving={isSaving}
          isSending={isSending}
          canSend={!isLoading && !isSaving && !isSending}
        />
      </div>
      <Footer />
    </>
  );
}