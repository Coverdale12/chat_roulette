import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from "app/api/queryClient";
import { BrowserRouter } from 'react-router';


export const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </BrowserRouter>
  );
};