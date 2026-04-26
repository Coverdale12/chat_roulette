import styles from './Entry.module.scss';
import { type EntryProps } from './Entry.types';

const Entry: React.FC<EntryProps> = ({
  id,
  name,
  label,
  type = 'text',
  value,
  error,
  touched,
  placeholder,
  required = false,
  disabled = false,
  autoComplete,
  checked,
  options,
  onChange,
  onBlur,
  onFocus,
}) => {
  const showError = touched && error;
  
  // Рендер для radio группы
  if (type === 'radio' && options) {
    return (
      <div className={styles.entryContainer}>
        <div className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </div>
        <div className={styles.radioGroup}>
          {options.map((option) => (
            <label key={option.value} className={styles.radioLabel}>
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={onChange}
                onBlur={onBlur}
                onFocus={onFocus}
                disabled={disabled || option.disabled}
                className={styles.radioInput}
              />
              <span className={styles.radioText}>{option.label}</span>
            </label>
          ))}
        </div>
        {showError && (
          <span className={styles.errorMessage}>{error}</span>
        )}
      </div>
    );
  }
  
  // Рендер для checkbox
  if (type === 'checkbox') {
    return (
      <div className={styles.entryContainer}>
        <label className={`${styles.checkboxLabel} ${disabled ? styles.disabled : ''}`}>
          <input
            type="checkbox"
            id={id}
            name={name}
            checked={checked || (typeof value === 'boolean' ? value : false)}
            onChange={onChange}
            onBlur={onBlur}
            onFocus={onFocus}
            disabled={disabled}
            className={`${styles.checkboxInput} ${showError ? styles.inputError : ''}`}
          />
          <span className={styles.checkboxText}>
            {label}
            {required && <span className={styles.required}>*</span>}
          </span>
        </label>
        {showError && (
          <span className={styles.errorMessage}>{error}</span>
        )}
      </div>
    );
  }
  
  // Рендер для textarea и обычных input
  const InputComponent = type === 'textarea' ? 'textarea' : 'input';
  
  return (
    <div className={styles.entryContainer}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>
      
      <InputComponent
        id={id}
        name={name}
        type={type !== 'textarea' ? type : undefined}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        className={`${styles.input} ${showError ? styles.inputError : ''}`}
        rows={type === 'textarea' ? 4 : undefined}
      />
      
      {showError && (
        <span className={styles.errorMessage}>{error}</span>
      )}
    </div>
  );
};

export default Entry;