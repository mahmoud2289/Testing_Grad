import styles from '../InitiateContractMain.module.css';

export default function FormRadioGroup({
  label,
  name,
  value,
  onChange,
  options = [],
  required = false,
  disabled = false,
  error,
  helpText,
  inline = false,
  className = ''
}) {
  return (
    <div className={`${styles.formGroup} ${className}`}>
      {label && (
        <label className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <div className={`${styles.radioGroup} ${inline ? styles.radioGroupInline : ''}`}>
        {options.map((option) => (
          <label key={option.value} className={styles.radioLabel}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              disabled={disabled || option.disabled}
              className={styles.radio}
            />
            <span className={styles.radioCustom}></span>
            <span className={styles.radioText}>{option.label}</span>
          </label>
        ))}
      </div>
      {error && <span className={styles.errorText}>{error}</span>}
      {helpText && !error && <span className={styles.helpText}>{helpText}</span>}
    </div>
  );
}
