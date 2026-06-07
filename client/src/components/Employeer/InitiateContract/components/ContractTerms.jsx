import { FiCalendar, FiMapPin, FiClock } from 'react-icons/fi';
import { FormSelect, FormDatePicker, FormInput, FormRadioGroup, FormCheckbox } from './index';
import styles from '../InitiateContractMain.module.css';

const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contractor', label: 'Contractor' },
  { value: 'intern', label: 'Intern' }
];

const WORK_LOCATION_OPTIONS = [
  { value: 'on-site', label: 'On-site' },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' }
];

const CONTRACT_DURATION_OPTIONS = [
  { value: 'permanent', label: 'Permanent/Indefinite' },
  { value: 'fixed-term', label: 'Fixed Term' }
];

export default function ContractTerms({
  employmentType,
  startDate,
  contractDuration,
  endDate,
  probationPeriod,
  hasProbation,
  workLocation,
  workAddress,
  onEmploymentTypeChange,
  onStartDateChange,
  onContractDurationChange,
  onEndDateChange,
  onProbationPeriodChange,
  onHasProbationChange,
  onWorkLocationChange,
  onWorkAddressChange
}) {
  const today = new Date().toISOString().split('T')[0];

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionIcon}>
          <FiCalendar />
        </div>
        <div>
          <h2 className={styles.sectionTitle}>Core Contract Terms</h2>
          <p className={styles.sectionSubtitle}>Employment type, duration, and work arrangements</p>
        </div>
      </div>

      <div className={styles.formGrid}>
        <FormSelect
          label="Employment Type"
          name="employmentType"
          value={employmentType}
          onChange={onEmploymentTypeChange}
          options={EMPLOYMENT_TYPES}
          placeholder="Select employment type"
          required
        />

        <FormDatePicker
          label="Start Date"
          name="startDate"
          value={startDate}
          onChange={onStartDateChange}
          min={today}
          required
          helpText="When the employee will begin working"
        />
      </div>

      <div className={styles.formGroup}>
        <FormRadioGroup
          label="Contract Duration"
          name="contractDuration"
          value={contractDuration}
          onChange={onContractDurationChange}
          options={CONTRACT_DURATION_OPTIONS}
          inline
        />
      </div>

      {contractDuration === 'fixed-term' && (
        <div className={styles.conditionalField}>
          <FormDatePicker
            label="End Date"
            name="endDate"
            value={endDate}
            onChange={onEndDateChange}
            min={startDate || today}
            required
            helpText="Contract end date for fixed-term employment"
          />
        </div>
      )}

      <div className={styles.divider} />

      <div className={styles.probationRow}>
        <div className={styles.probationToggle}>
          <FormCheckbox
            label="Include Probation Period"
            name="hasProbation"
            checked={hasProbation}
            onChange={onHasProbationChange}
          />
        </div>
        {hasProbation && (
          <FormInput
            label="Probation Duration"
            name="probationPeriod"
            value={probationPeriod}
            onChange={onProbationPeriodChange}
            placeholder="e.g. 3 months"
            className={styles.probationInput}
          />
        )}
      </div>

      <div className={styles.divider} />

      <div className={styles.formGroup}>
        <FormRadioGroup
          label="Work Location"
          name="workLocation"
          value={workLocation}
          onChange={onWorkLocationChange}
          options={WORK_LOCATION_OPTIONS}
          inline
        />
      </div>

      {(workLocation === 'on-site' || workLocation === 'hybrid') && (
        <div className={styles.conditionalField}>
          <FormInput
            label="Office Address"
            name="workAddress"
            value={workAddress}
            onChange={onWorkAddressChange}
            placeholder="e.g. 123 Tech Park, San Francisco, CA 94105"
            helpText="Primary work location address"
          />
        </div>
      )}
    </section>
  );
}
