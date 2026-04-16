import { useEffect, useRef } from 'react';
import { getCSRFToken } from '../lib/authApi';

export const useAuthInit = () => {
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      getCSRFToken().catch(console.error);
    }
  }, []);
}