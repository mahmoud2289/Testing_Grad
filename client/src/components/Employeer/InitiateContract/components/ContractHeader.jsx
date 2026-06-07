import { FiUser, FiBriefcase, FiUsers } from 'react-icons/fi';
import { FormInput, FormSelect } from './index';
import styles from '../InitiateContractMain.module.css';

export default function ContractHeader({
  candidateName,
  candidateEmail,
  candidateAvatar,
  positionTitle,
  department,
  reportingManager,
  departments = [],
  managers = [],
  onPositionChange,
  onDepartmentChange,
  onManagerChange
}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionIcon}>
          <FiUser />
        </div>
        <div>
          <h2 className={styles.sectionTitle}>Contract Details</h2>
          <p className={styles.sectionSubtitle}>Candidate information and role assignment</p>
        </div>
      </div>

      <div className={styles.candidateCard}>
        <div className={styles.candidateInfo}>
          <div className={styles.candidateAvatar}>
            {candidateAvatar ? (
              <img src={candidateAvatar} alt={candidateName} />
            ) : (
              <span>{candidateName?.split(' ').map(n => n[0]).join('').toUpperCase()}</span>
            )}
          </div>
          <div className={styles.candidateDetails}>
            <h3 className={styles.candidateName}>{candidateName}</h3>
            <p className={styles.candidateEmail}>{candidateEmail}</p>
          </div>
        </div>
        <div className={styles.candidateStatus}>
          <span className={styles.statusBadge}>Interviewed</span>
        </div>
      </div>

      <div className={styles.formGrid}>
        <FormInput
          label="Position/Role Title"
          name="positionTitle"
          value={positionTitle}
          onChange={onPositionChange}
          placeholder="e.g. Senior Software Engineer"
          required
        />
        <FormInput
           label="Department/Team"
          name="department"
          value={department}
          onChange={onDepartmentChange}
          options={departments}
          placeholder="Select department"
          required
        />
        <FormInput
          label="Reporting Manager"
          name="reportingManager"
          value={reportingManager}
          onChange={onManagerChange}
          options={managers}
          placeholder="Search for manager..."
          searchable
          required
        />
      </div>
    </section>
  );
}
