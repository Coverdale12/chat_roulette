// features/form/components/Form/Form.tsx
import {type FormProps } from '../types/form.types';
import s from './Form.module.scss';


const Form: React.FC<FormProps> = ({
  onSubmit,
  children,
  className = '',
  isLoading = false,
}) => {
  return (
    <form onSubmit={onSubmit} className={`${s.form} ${className}`} noValidate>
      <fieldset disabled={isLoading} className={s.fieldset}>
        {children}
      </fieldset>
    </form>
  );
};

export default Form