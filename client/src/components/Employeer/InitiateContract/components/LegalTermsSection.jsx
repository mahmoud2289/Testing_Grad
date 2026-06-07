import { FiFileText, FiEdit3, FiAlertTriangle } from 'react-icons/fi';
import { FormSelect, FormTextarea, FormInput } from './index';
import styles from '../InitiateContractMain.module.css';

const CONTRACT_TEMPLATES = [
  { value: 'standard-engineer', label: 'Standard Software Engineer Contract' },
  { value: 'senior-engineer', label: 'Senior Engineer Contract' },
  { value: 'junior-marketing', label: 'Junior Marketing Contract' },
  { value: 'manager', label: 'Manager/Lead Contract' },
  { value: 'intern', label: 'Internship Agreement' },
  { value: 'contractor', label: 'Contractor Agreement' },
  { value: 'custom', label: 'Custom Contract (Start Fresh)' }
];

const NOTICE_PERIOD_OPTIONS = [
  { value: '0', label: 'No Notice Required' },
  { value: '7', label: '7 Days' },
  { value: '14', label: '14 Days' },
  { value: '30', label: '30 Days' },
  { value: '60', label: '60 Days' },
  { value: '90', label: '90 Days' },
  { value: 'custom', label: 'Custom Period' }
];

export default function LegalTermsSection({
  contractTemplate,
  customClauses,
  terminationNoticePeriod,
  customNoticePeriod,
  nonCompeteClause,
  ndaRequired,
  equipmentReturnPolicy,
  onTemplateChange,
  onCustomClausesChange,
  onNoticePeriodChange,
  onCustomNoticePeriodChange,
  onNonCompeteChange,
  onNdaRequiredChange,
  onEquipmentPolicyChange
}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionIcon}>
          <FiFileText />
        </div>
        <div>
          <h2 className={styles.sectionTitle}>Terms & Legal Clauses</h2>
          <p className={styles.sectionSubtitle}>Contract templates and legal requirements</p>
        </div>
      </div>

      <div className={styles.clauseEditor}>
        <FormTextarea
          label="Custom Clauses"
          name="customClauses"
          value={customClauses}
          onChange={onCustomClausesChange}
          placeholder="Add any specific terms, conditions, or clauses...

Example clauses to consider:
• Non-compete agreements
• Intellectual property rights
• Confidentiality requirements
• Work product ownership"
          rows={8}
          helpText="These clauses will be appended to the selected template"
        />
      </div>

      <div className={styles.divider} />

      <div className={styles.terminationSection}>
        <h3 className={styles.subSectionTitle}>
          <FiAlertTriangle className={styles.titleIcon} />
          Termination Conditions
        </h3>

        <div className={styles.formRow}>
          <FormSelect
            label="Notice Period (Employee)"
            name="terminationNoticePeriod"
            value={terminationNoticePeriod}
            onChange={onNoticePeriodChange}
            options={NOTICE_PERIOD_OPTIONS}
            helpText="Required notice before resignation"
          />

          {terminationNoticePeriod === 'custom' && (
            <FormInput
              label="Custom Notice Period"
              name="customNoticePeriod"
              value={customNoticePeriod}
              onChange={onCustomNoticePeriodChange}
              placeholder="e.g. 45 days"
            />
          )}
        </div>
      </div>

      <div className={styles.legalCheckboxes}>
        <div className={styles.legalOption}>
          <label className={styles.legalCheckbox}>
            <input
              type="checkbox"
              checked={nonCompeteClause}
              onChange={onNonCompeteChange}
            />
            <span className={styles.checkboxCustomLegal}></span>
            <div className={styles.legalOptionContent}>
              <span className={styles.legalOptionTitle}>Non-Compete Clause</span>
              <span className={styles.legalOptionDesc}>
                Restrict employee from joining competitors for a specified period after leaving
              </span>
            </div>
          </label>
        </div>

        <div className={styles.legalOption}>
          <label className={styles.legalCheckbox}>
            <input
              type="checkbox"
              checked={ndaRequired}
              onChange={onNdaRequiredChange}
            />
            <span className={styles.checkboxCustomLegal}></span>
            <div className={styles.legalOptionContent}>
              <span className={styles.legalOptionTitle}>NDA Required</span>
              <span className={styles.legalOptionDesc}>
                Include non-disclosure agreement for confidential information
              </span>
            </div>
          </label>
        </div>
      </div>

      <FormTextarea
        label="Equipment Return Policy"
        name="equipmentReturnPolicy"
        value={equipmentReturnPolicy}
        onChange={onEquipmentPolicyChange}
        placeholder="Describe the policy for returning company equipment upon termination..."
        rows={3}
        helpText="Specify what equipment must be returned and within what timeframe"
      />
    </section>
  );
}
