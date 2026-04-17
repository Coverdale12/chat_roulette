// features/form/hooks/useForm.ts
import { useState, useCallback, type ChangeEvent, type FocusEvent } from 'react';
import { type UseFormOptions, type FormState } from '../types/form.types';

export const useForm = <T extends Record<string, any>>({
  initialValues,
  validate,
  onSubmit,
}: UseFormOptions<T>) => {
  const [state, setState] = useState<FormState<T>>({
    values: initialValues,
    errors: {} as Partial<Record<keyof T, string>>,
    touched: {} as Partial<Record<keyof T, boolean>>,
    isSubmitting: false,
    isValid: true,
  });

  const validateForm = useCallback(() => {
    if (!validate) return true;
    
    const errors = validate(state.values);
    setState(prev => ({ ...prev, errors }));
    const isValid = Object.keys(errors).length === 0;
    setState(prev => ({ ...prev, isValid }));
    return isValid;
  }, [validate, state.values]);

  const handleChange = useCallback((
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    
    setState(prev => ({
      ...prev,
      values: {
        ...prev.values,
        [name]: type === 'number' ? Number(value) : value,
      },
    }));
  }, []);

  const handleBlur = useCallback((
    e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name } = e.target;
    
    setState(prev => ({
      ...prev,
      touched: {
        ...prev.touched,
        [name]: true,
      },
    }));
    
    // Валидация при потере фокуса
    if (validate) {
      const errors = validate(state.values);
      setState(prev => ({ ...prev, errors }));
    }
  }, [validate, state.values]);

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    // Отмечаем все поля как touched
    const allTouched = Object.keys(state.values).reduce((acc, key) => {
      acc[key as keyof T] = true;
      return acc;
    }, {} as Partial<Record<keyof T, boolean>>);
    
    setState(prev => ({ ...prev, touched: allTouched }));
    
    const isValid = validateForm();
    
    if (isValid && !state.isSubmitting) {
      setState(prev => ({ ...prev, isSubmitting: true }));
      try {
        await onSubmit(state.values);
      } finally {
        setState(prev => ({ ...prev, isSubmitting: false }));
      }
    }
  }, [state.values, state.isSubmitting, validateForm, onSubmit]);

  const setFieldValue = useCallback((name: keyof T, value: any) => {
    setState(prev => ({
      ...prev,
      values: {
        ...prev.values,
        [name]: value,
      },
    }));
  }, []);

  const setFieldError = useCallback((name: keyof T, error: string) => {
    setState(prev => ({
      ...prev,
      errors: {
        ...prev.errors,
        [name]: error,
      },
    }));
  }, []);

  const resetForm = useCallback(() => {
    setState({
      values: initialValues,
      errors: {} as Partial<Record<keyof T, string>>,
      touched: {} as Partial<Record<keyof T, boolean>>,
      isSubmitting: false,
      isValid: true,
    });
  }, [initialValues]);

  return {
    values: state.values,
    errors: state.errors,
    touched: state.touched,
    isSubmitting: state.isSubmitting,
    isValid: state.isValid,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldError,
    resetForm,
  };
};