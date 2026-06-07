import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    FiArrowLeft,
    FiFileText,
    FiBriefcase,
    FiCalendar,
    FiDollarSign,
    FiMapPin,
    FiClock,
    FiCheck,
    FiX,
    FiLoader,
    FiDownload,
    FiEdit3,
    FiHome,
    FiShield,
    FiAlertCircle,
    FiGift,
    FiHeart,
    FiUser,
    FiPenTool
} from "react-icons/fi";
import styles from "./ViewContractMain.module.css";
import useAuth from "../../../hooks/useAuth";
import { getContractByApplication, signContract } from "../../../services/Contract";

// Helper function to format date
const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
};

// Helper function to format currency
const formatCurrency = (amount, currency = "USD") => {
    if (!amount) return "Not specified";
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

// Helper to format employment type
const formatEmploymentType = (type) => {
    const typeMap = {
        fullTime: "Full Time",
        partTime: "Part Time",
        contract: "Contract",
        contractor: "Contractor",
        intern: "Internship"
    };
    return typeMap[type] || type || "Not specified";
};

// Helper to format work location
const formatWorkLocation = (location) => {
    const locationMap = {
        remote: "Remote",
        hybrid: "Hybrid",
        onsite: "On-site"
    };
    return locationMap[location] || location || "Not specified";
};

export default function ViewContractMain() {
    const location = useLocation();
    const navigate = useNavigate();
    const applicationId = location.state?.applicationId;
    
    const [contract, setContract] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSigning, setIsSigning] = useState(false);
    const [showSignModal, setShowSignModal] = useState(false);
    const [signature, setSignature] = useState("");
    const [signatureError, setSignatureError] = useState(null);
    const [isDownloading, setIsDownloading] = useState(false);

    const signatureRef = useRef(null);
    const { auth } = useAuth();
    const token = auth?.accessToken;
    useEffect(() => {
        const fetchContract = async () => {
            if (!token || !applicationId) {
                setError("Missing authentication or application information");
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                setError(null);
                const data = await getContractByApplication(applicationId, token);
                
                if (data.error) {
                    setError(data.error);
                } else {
                    setContract(data.contract || data);
                }
            } catch (err) {
                console.error("Error fetching contract:", err);
                setError("Failed to load contract. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchContract();
    }, [token, applicationId]);

    const handleSignContract = async () => {
        if (!signature.trim()) {
            setSignatureError("Please enter your signature");
            return;
        }

        setIsSigning(true);
        setSignatureError(null);

        try {
            const result = await signContract(contract._id, token);

            if (result.error) {
                setSignatureError(result.error);
            } else {
                setContract(prev => ({
                    ...prev,
                    candidateSignature: signature,
                    contractStatus: "signed"
                }));
                setShowSignModal(false);
            }
        } catch (err) {
            console.error("Error signing contract:", err);
            setSignatureError("Failed to sign contract. Please try again.");
        } finally {
            setIsSigning(false);
        }
    };

    const handleDownloadAttachments = () => {
        if (!contract?.attachments || contract.attachments.length === 0) {
            return;
        }
        contract?.attachments.forEach((ele)=>{
        window.open(ele.url, '_blank');
        })

        for (const attachment of contract.attachments) {
            const fileUrl = typeof attachment === 'string' ? attachment : attachment.url || attachment.path;
            
            if (!fileUrl) continue;

            // Open in new tab
        }
    };

    if (isLoading) {
        return (
            <div className={styles.loadingContainer}>
                <div className={styles.loadingSpinner}>
                    <FiLoader />
                </div>
                <p>Loading contract details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.errorContainer}>
                <div className={styles.errorIcon}>
                    <FiX />
                </div>
                <h2>Unable to Load Contract</h2>
                <p>{error}</p>
                <button className={styles.backBtn} onClick={() => navigate("/myApplications")}>
                    <FiArrowLeft />
                    Back to Applications
                </button>
            </div>
        );
    }

    if (!contract) {
        return (
            <div className={styles.errorContainer}>
                <div className={styles.errorIcon}>
                    <FiFileText />
                </div>
                <h2>Contract Not Found</h2>
                <p>The contract you're looking for doesn't exist or hasn't been created yet.</p>
                <button className={styles.backBtn} onClick={() => navigate("/myApplications")}>
                    <FiArrowLeft />
                    Back to Applications
                </button>
            </div>
        );
    }

    const position = contract.position || {};
    const terms = contract.contractTerms || {};
    const compensation = contract.compensation || {};
    const benefits = compensation.benefits || {};
    const legalTerms = contract.legalTerms || {};
       const isSigned = contract.contractStatus === "signed";
    console.log("Contract data:", contract);
    console.log("Contract data:", isSigned);
    return (
        <div className={styles.container}>
            {/* Page Header */}
            <header className={styles.pageHeader}>
                <button className={styles.backButton} onClick={() => navigate("/myApplications")}>
                    <FiArrowLeft />
                    Back
                </button>

                <div className={styles.headerContent}>
                    <div className={styles.headerIcon}>
                        <FiFileText />
                    </div>
                    <div className={styles.headerText}>
                        <h1>Employment Contract</h1>
                        <p>{position.title || "Position"} at {position.department || "Company"}</p>
                    </div>
                </div>

                <div className={styles.statusBadge}>
                    {isSigned ? (
                        <span className={styles.signedBadge}>
                            <FiCheck /> Signed
                        </span>
                    ) : (
                        <span className={styles.pendingBadge}>
                            <FiClock /> Pending Signature
                        </span>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <div className={styles.mainContent}>
                {/* Left Column - Contract Details */}
                <div className={styles.leftColumn}>
                    {/* Position Details */}
                    <section className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div className={styles.sectionIcon}>
                                <FiBriefcase />
                            </div>
                            <div>
                                <h2 className={styles.sectionTitle}>Position Details</h2>
                                <p className={styles.sectionSubtitle}>Your role and responsibilities</p>
                            </div>
                        </div>
                        <div className={styles.detailGrid}>
                            <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Job Title</span>
                                <span className={styles.detailValue}>{position.title || "Not specified"}</span>
                            </div>
                            <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Department</span>
                                <span className={styles.detailValue}>{position.department || "Not specified"}</span>
                            </div>
                            <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Reporting Manager</span>
                                <span className={styles.detailValue}>
                                    <FiUser className={styles.valueIcon} />
                                    {position.reportingManager || "Not specified"}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Contract Terms */}
                    <section className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div className={styles.sectionIcon}>
                                <FiCalendar />
                            </div>
                            <div>
                                <h2 className={styles.sectionTitle}>Contract Terms</h2>
                                <p className={styles.sectionSubtitle}>Employment conditions and schedule</p>
                            </div>
                        </div>
                        <div className={styles.detailGrid}>
                            <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Employment Type</span>
                                <span className={styles.detailValue}>{formatEmploymentType(terms.employmentType)}</span>
                            </div>
                            <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Start Date</span>
                                <span className={styles.detailValue}>{formatDate(terms.startDate)}</span>
                            </div>
                            <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Contract Duration</span>
                                <span className={styles.detailValue}>
                                    {terms.contractDuration === "permanent" ? "Permanent" : terms.contractDuration || "Not specified"}
                                </span>
                            </div>
                            <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Work Location</span>
                                <span className={styles.detailValue}>
                                    <FiHome className={styles.valueIcon} />
                                    {formatWorkLocation(terms.workLocation)}
                                </span>
                            </div>
                            {terms.workAddress && (
                                <div className={`${styles.detailItem} ${styles.fullWidth}`}>
                                    <span className={styles.detailLabel}>Work Address</span>
                                    <span className={styles.detailValue}>
                                        <FiMapPin className={styles.valueIcon} />
                                        {terms.workAddress}
                                    </span>
                                </div>
                            )}
                            {terms.hasProbation && (
                                <div className={styles.detailItem}>
                                    <span className={styles.detailLabel}>Probation Period</span>
                                    <span className={styles.detailValue}>{terms.probationPeriod || "3 months"}</span>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Compensation */}
                    <section className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div className={styles.sectionIcon}>
                                <FiDollarSign />
                            </div>
                            <div>
                                <h2 className={styles.sectionTitle}>Compensation</h2>
                                <p className={styles.sectionSubtitle}>Salary and benefits package</p>
                            </div>
                        </div>

                        <div className={styles.salaryCard}>
                            <p className={styles.salaryLabel}>Base Salary</p>
                            <p className={styles.salaryAmount}>
                                {formatCurrency(compensation.baseSalary, compensation.currency)}
                            </p>
                            <p className={styles.salaryFrequency}>per {compensation.frequency || "year"}</p>
                            {compensation.signOnBonus > 0 && (
                                <div className={styles.bonusTag}>
                                    <FiGift />
                                    +{formatCurrency(compensation.signOnBonus, compensation.currency)} Sign-on Bonus
                                </div>
                            )}
                        </div>

                        {/* Benefits */}
                        <div className={styles.benefitsGrid}>
                            {benefits.healthInsurance && (
                                <div className={styles.benefitItem}>
                                    <FiCheck className={styles.benefitIcon} />
                                    Health Insurance
                                </div>
                            )}
                            {benefits.paidTimeOff && (
                                <div className={styles.benefitItem}>
                                    <FiCheck className={styles.benefitIcon} />
                                    Paid Time Off
                                </div>
                            )}
                            {benefits.retirement401k && (
                                <div className={styles.benefitItem}>
                                    <FiCheck className={styles.benefitIcon} />
                                    401(k) Plan
                                </div>
                            )}
                            {benefits.remoteWork && (
                                <div className={styles.benefitItem}>
                                    <FiCheck className={styles.benefitIcon} />
                                    Remote Work
                                </div>
                            )}
                            {benefits.gymMembership && (
                                <div className={styles.benefitItem}>
                                    <FiCheck className={styles.benefitIcon} />
                                    Gym Membership
                                </div>
                            )}
                            {benefits.stockOptions && (
                                <div className={styles.benefitItem}>
                                    <FiCheck className={styles.benefitIcon} />
                                    Stock Options
                                </div>
                            )}
                        </div>

                        {compensation.customBenefits && (
                            <p className={styles.customBenefits}>{compensation.customBenefits}</p>
                        )}
                    </section>

                    {/* Legal Terms */}
                    <section className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <div className={styles.sectionIcon}>
                                <FiShield />
                            </div>
                            <div>
                                <h2 className={styles.sectionTitle}>Legal Terms</h2>
                                <p className={styles.sectionSubtitle}>Contractual obligations and clauses</p>
                            </div>
                        </div>
                        <div className={styles.legalGrid}>
                            <div className={styles.legalItem}>
                                <span className={styles.legalLabel}>Notice Period</span>
                                <span className={styles.legalValue}>
                                    {legalTerms.terminationNoticePeriod || "30"} days
                                </span>
                            </div>
                            <div className={styles.legalItem}>
                                <span className={styles.legalLabel}>NDA Required</span>
                                <span className={`${styles.legalValue} ${legalTerms.ndaRequired ? styles.yes : styles.no}`}>
                                    {legalTerms.ndaRequired ? "Yes" : "No"}
                                </span>
                            </div>
                            <div className={styles.legalItem}>
                                <span className={styles.legalLabel}>Non-Compete Clause</span>
                                <span className={`${styles.legalValue} ${legalTerms.nonCompeteClause ? styles.yes : styles.no}`}>
                                    {legalTerms.nonCompeteClause ? "Yes" : "No"}
                                </span>
                            </div>
                        </div>

                        {legalTerms.customClauses && (
                            <div className={styles.customClauses}>
                                <h4>Additional Terms</h4>
                                <p>{legalTerms.customClauses}</p>
                            </div>
                        )}
                    </section>
                </div>

                {/* Right Column - Signatures & Actions */}
                <div className={styles.rightColumn}>
                    {/* Signatures */}
                    <div className={styles.signatureCard}>
                        <h3><FiEdit3 /> Signatures</h3>
                        
                        <div className={styles.signatureBox}>
                            <p className={styles.signatureLabel}>Employer Signature</p>
                            {contract.employerSignature ? (
                                <div className={styles.signatureValue}>
                                    <span className={styles.signatureText}>{contract.employerSignature}</span>
                                    <FiCheck className={styles.signedIcon} />
                                </div>
                            ) : (
                                <span className={styles.pendingText}>Pending</span>
                            )}
                        </div>

                        <div className={styles.signatureBox}>
                            <p className={styles.signatureLabel}>Your Signature</p>
                            {contract.candidateSignature ? (
                                <div className={styles.signatureValue}>
                                    <span className={styles.signatureText}>{contract.candidateSignature}</span>
                                    <FiCheck className={styles.signedIcon} />
                                </div>
                            ) : (
                                <span className={styles.pendingText}>Awaiting your signature</span>
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className={styles.actionsCard}>
                        {!isSigned && (
                            <button 
                                className={styles.signButton}
                                onClick={() => setShowSignModal(true)}
                            >
                                <FiPenTool />
                                Sign Contract
                            </button>
                        )}
                        
                        {/* Attachments */}
                        {contract?.attachments && contract.attachments.length > 0 && (
                            <div className={styles.attachmentsSection}>
                                <h4 className={styles.attachmentsTitle}>
                                    <FiFileText /> Attachments ({contract.attachments.length})
                                </h4>
                                <div className={styles.attachmentsList}>
                                    {contract.attachments.map((attachment, index) => {
                                        const fileUrl = typeof attachment === 'string' ? attachment : attachment.url || attachment.path;
                                        const fileName = typeof attachment === 'string' 
                                            ? fileUrl.split('/').pop() 
                                            : attachment.name || attachment.filename || `Document ${index + 1}`;
                                        
                                        return (
                                            <button
                                                key={index}
                                                className={styles.attachmentButton}
                                                onClick={() => window.open(fileUrl, '_blank')}
                                            >
                                                <FiDownload />
                                                {fileName}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Sign Modal */}
            {showSignModal && (
                <div className={styles.modalOverlay} onClick={() => setShowSignModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <button className={styles.modalClose} onClick={() => setShowSignModal(false)}>
                            <FiX />
                        </button>

                        <div className={styles.modalHeader}>
                            <div className={styles.modalIcon}>
                                <FiEdit3 />
                            </div>
                            <h2>Sign Contract</h2>
                            <p>Enter your full legal name as your electronic signature</p>
                        </div>

                        {signatureError && (
                            <div className={styles.signatureError}>
                                <FiAlertCircle />
                                {signatureError}
                            </div>
                        )}

                        <div className={styles.signatureInput}>
                            <label htmlFor="signature">Your Signature</label>
                            <input
                                ref={signatureRef}
                                id="signature"
                                type="text"
                                value={signature}
                                onChange={(e) => setSignature(e.target.value)}
                                placeholder="Type your full legal name"
                                className={styles.signatureField}
                            />
                            <p className={styles.signatureHint}>
                                By signing, you agree to all terms and conditions outlined in this contract.
                            </p>
                        </div>

                        <div className={styles.modalActions}>
                            <button 
                                className={styles.cancelButton}
                                onClick={() => setShowSignModal(false)}
                            >
                                Cancel
                            </button>
                            <button 
                                className={styles.confirmButton}
                                onClick={handleSignContract}
                                disabled={isSigning}
                            >
                                {isSigning ? (
                                    <>
                                        <FiLoader className={styles.buttonSpinner} />
                                        Signing...
                                    </>
                                ) : (
                                    <>
                                        <FiCheck />
                                        Confirm & Sign
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
