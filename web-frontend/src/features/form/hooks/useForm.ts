import { useState, useCallback, type ChangeEvent, type FocusEvent, useEffect, useRef } from 'react';
import { type UseFormOptions } from '../types/form.types';
import type { HTMLFormElement } from 'shared/ui/entry/Entry.types';

export const useForm = <T extends Record<string, any>>({
  initialValues,
  validate,
  onSubmit,
  resetAfterSubmit = false,
}: UseFormOptions<T>) => {
  const isMounted = useRef(true);
  const initialValuesRef = useRef(initialValues);
  
  const [state, setState] = useState({
    values: initialValues,
    errors: {} as Partial<Record<keyof T, string>>,
    touched: {} as Partial<Record<keyof T, boolean>>,
    isSubmitting: false,
    isValid: true,
  });

  useEffect(() => {
    initialValuesRef.current = initialValues;
  }, [initialValues]);

  useEffect(() => {
    if (JSON.stringify(state.values) !== JSON.stringify(initialValues)) {
      setState(prev => ({ ...prev, values: initialValues }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const validateForm = useCallback(() => {
    if (!validate) return true;
    
    const errors = validate(state.values);
    setState(prev => ({ ...prev, errors }));
    const isValid = Object.keys(errors).length === 0;
    setState(prev => ({ ...prev, isValid }));
    return isValid;
  }, [validate, state.values]);

  const handleChange = useCallback((
    e: ChangeEvent<HTMLFormElement>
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
    e: FocusEvent<HTMLFormElement>
  ) => {
    const { name } = e.target;
    
    setState(prev => ({
      ...prev,
      touched: {
        ...prev.touched,
        [name]: true,
      },
    }));
    
    if (validate) {
      const errors = validate(state.values);
      setState(prev => ({ ...prev, errors }));
    }
  }, [validate, state.values]);

  // ✅ ИСПРАВЛЕННЫЙ handleSubmit
  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    


    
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
        
        
        if (resetAfterSubmit) {
          setState(prev => ({ 
            ...prev, 
            values: initialValuesRef.current,
            errors: {},
            touched: {},
          }));
          
        }
      } catch (error) {
        // Ошибка уже обработана в mutation.onError
      } finally {
        // ✅ ВАЖНО: Сбрасываем isSubmitting в любом случае
        if (isMounted.current) {
          setState(prev => ({ ...prev, isSubmitting: false }));
        }
      }
    }
    
  
  }, [state.values, state.isSubmitting, validateForm, onSubmit, resetAfterSubmit]);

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
      values: initialValuesRef.current,
      errors: {} as Partial<Record<keyof T, string>>,
      touched: {} as Partial<Record<keyof T, boolean>>,
      isSubmitting: false,
      isValid: true,
    });
  }, []);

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