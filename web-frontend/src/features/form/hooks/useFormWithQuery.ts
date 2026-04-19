// features/form/hooks/useFormWithQuery.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from './useForm';
import { type UseFormWithQueryOptions } from '../types/form.types';
import { useEffect } from 'react';
import type { ApiError } from 'shared/api/lib/fetchData';

export const useFormWithQuery = <T extends Record<string, any>, TData = T>({
  queryKey,
  queryFn,
  mutationFn,
  initialValues,
  validate,
  onSuccess,
  onError,
  transformData,
  resetAfterSubmit = false,
}: UseFormWithQueryOptions<T, TData>) => {
  const queryClient = useQueryClient();

  // Загружаем данные ТОЛЬКО если передан queryKey и queryFn
  const { data: serverData, isLoading: isLoadingData } = useQuery({
    queryKey: queryKey || ['disabled'],
    queryFn: queryFn || (() => Promise.resolve(null)),
    enabled: !!queryKey && !!queryFn, // Включаем только если оба параметра есть
  });

  // Мутация для отправки
  const mutation = useMutation({
    mutationFn,
    onSuccess: (data, variables) => {
      if (queryKey) {
        queryClient.invalidateQueries({ queryKey });
      }
      onSuccess?.(data, variables);
    },
    onError: (error, variables) => {
      onError?.(error as ApiError, variables);
    },
  });

  // Получаем начальные значения
  const getInitialValues = (): T => {
    if (serverData && transformData) {
      return transformData(serverData) as T;
    }
    if (serverData) {
      return serverData as T;
    }
    return initialValues;
  };

  const form = useForm<T>({
    initialValues: getInitialValues(),
    validate,
    onSubmit: async (values) => {
      await mutation.mutateAsync(values);
    },
    resetAfterSubmit,
  });

  // Обновляем форму при загрузке данных (только если есть serverData)
  useEffect(() => {
    if (serverData && !isLoadingData) {
      const newValues = transformData ? transformData(serverData) : serverData;
      if (JSON.stringify(form.values) !== JSON.stringify(newValues)) {
        Object.entries(newValues as object).forEach(([key, value]) => {
          if (form.values[key as keyof T] !== value) {
            form.setFieldValue(key as keyof T, value);
          }
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverData, isLoadingData]);

  return {
    ...form,
    isSubmitting: mutation.isPending || form.isSubmitting,
    isLoadingData: queryKey ? isLoadingData : false, // Если нет queryKey - загрузки нет
    isSaving: mutation.isPending,
    saveError: mutation.error,
    submitError: mutation.error,
    isSuccess: mutation.isSuccess,
    data: mutation.data,
  };
};