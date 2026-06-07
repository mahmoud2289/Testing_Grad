import styles from '../InitiateContractMain.module.css';

export default function FormTextarea({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  rows = 4,
  error,
  helpText,
  maxLength,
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
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        rows={rows}
        maxLength={maxLength}
        className={`${styles.textarea} ${error ? styles.inputError : ''}`}
      />
      <div className={styles.textareaFooter}>
        {error && <span className={styles.errorText}>{error}</span>}
        {helpText && !error && <span className={styles.helpText}>{helpText}</span>}
        {maxLength && (
          <span className={styles.charCount}>
            {value?.length || 0}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
