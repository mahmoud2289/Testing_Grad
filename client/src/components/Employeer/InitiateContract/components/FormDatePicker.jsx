import styles from '../InitiateContractMain.module.css';

export default function FormDatePicker({
  label,
  name,
  value,
  onChange,
  required = false,
  disabled = false,
  min,
  max,
  error,
  helpText,
  className = ''
}) {
  return (
    <div className={`${styles.formGroup} ${className}`}>
      {label && (
        <label htmlFor={name} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <div className={styles.datePickerWrapper}>
        <input
          type="date"
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          min={min}
          max={max}
          className={`${styles.datePicker} ${error ? styles.inputError : ''}`}
        />
        <span className={styles.calendarIcon}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4.5 1v1H3a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-1.5V1a.5.5 0 0 0-1 0v1h-5V1a.5.5 0 0 0-1 0zm8.5 4H3v8h10V5z" fillRule="evenodd"/>
          </svg>
        </span>
      </div>
      {error && <span className={styles.errorText}>{error}</span>}
      {helpText && !error && <span className={styles.helpText}>{helpText}</span>}
    </div>
  );
}
