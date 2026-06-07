import styles from '../InitiateContractMain.module.css';

export default function FormCheckbox({
  label,
  name,
  checked,
  onChange,
  disabled = false,
  className = ''
}) {
  return (
    <label className={`${styles.checkboxLabel} ${className}`}>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className={styles.checkbox}
      />
      <span className={styles.checkboxCustom}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </span>
      <span className={styles.checkboxText}>{label}</span>
    </label>
  );
}
