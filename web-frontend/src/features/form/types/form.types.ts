import type { ReactNode } from "react";
import type { ApiError } from "shared/api/lib/fetchData";

export interface FieldConfig {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'textarea';
  placeholder?: string;
  required?: boolean;
  validate?: (value: any) => string | undefined;
}

export interface FormState<T = any> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isSubmitting: boolean;
  isValid: boolean;
}

export interface FormProps {
  onSubmit?: (e: React.FormEvent) => void;
  children: ReactNode;
  className?: string;
  isLoading?: boolean;
}

export interface UseFormOptions<T> {
  initialValues: T;
  validate?: (values: T) => Partial<Record<keyof T, string>>;
  onSubmit: (values: T) => void | Promise<void>;
  resetAfterSubmit?: boolean;
}

export interface UseFormWithQueryOptions<T, TData = T> {
  queryKey?: unknown[];
  queryFn?: () => Promise<TData>;
  mutationFn: (data: T) => Promise<any>;
  initialValues: T;
  validate?: (values: T) => Partial<Record<keyof T, string>>;
  onSuccess?: (data: any, variables: T) => void;
  onError?: (error: ApiError, variables: T) => void;
  transformData?: (data: TData) => T;
  resetAfterSubmit?: boolean;
}