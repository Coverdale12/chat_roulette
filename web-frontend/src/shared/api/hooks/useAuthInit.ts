import { useEffect, useRef } from 'react';
import { getCSRFToken } from '../lib/auth-api';

export const useAuthInit = () => {
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      getCSRFToken().catch(console.error);
    }
  }, []);
}