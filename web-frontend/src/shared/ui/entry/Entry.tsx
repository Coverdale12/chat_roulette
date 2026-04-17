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
  onChange,
  onBlur,
  onFocus,
}) => {
  const showError = touched && error;
  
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