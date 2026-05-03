import styles from './Entry.module.scss';
import { type EntryProps } from './Entry.types';
import useCssClass from 'shared/hooks/useCssClass';



const Entry: React.FC<EntryProps> = ({
  id,
  name,
  label,
  className = "",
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
  onFocus
}) => {
  const entryContainer = useCssClass([
    styles.entryContainer,
    className
  ])
  const showError = touched && error;

  const Label = () => {
    return (
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>
    )
  }

  const Error = () => <span className={styles.errorMessage}>{error}</span>



  // Рендер для select группы
  if (type === "select" && options) {
    return (
      <div className={entryContainer}>
        <Label />

        <select
          id={id}
          name={name}
          value={value as string | number}
          onChange={onChange}
          onBlur={onBlur}
          onFocus={onFocus}
          disabled={disabled}
          required={required}
          className={`${styles.select} ${showError ? styles.inputError : ''}`}
        >
          {placeholder && !value && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>

        {showError && <Error />}
      </div>
    );
  }

  // Рендер для radio группы
  if (type === 'radio' && options) {
    return (
      <div className={entryContainer}>
        <Label />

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
        {showError && <Error />}
      </div>
    );
  }

  // Рендер для checkbox
  if (type === 'checkbox') {
    return (
      <div className={entryContainer}>
        <label className={`${styles.checkboxLabel} ${disabled ? styles.disabled : ''}`}>
          <input
            type="checkbox"
            id={id}
            name={name}
            defaultChecked={checked || (typeof value === 'boolean' ? value : false)}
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
        {showError && <Error />}
      </div>
    );
  }

  // Рендер для textarea и обычных input
  const InputComponent = type === 'textarea' ? 'textarea' : 'input';

  return (
    <div className={entryContainer}>
      <Label />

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

      {showError && <Error />}
    </div>
  );
};

export default Entry;