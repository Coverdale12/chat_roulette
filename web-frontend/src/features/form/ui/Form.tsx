// features/form/components/Form/Form.tsx
import {type FormProps } from '../types/form.types';
import styles from './Form.module.scss';


export const Form: React.FC<FormProps> = ({
  onSubmit,
  children,
  className = '',
  isLoading = false,
}) => {
  return (
    <form onSubmit={onSubmit} className={`${styles.form} ${className}`} noValidate>
      <fieldset disabled={isLoading} className={styles.fieldset}>
        {children}
      </fieldset>
    </form>
  );
};