import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from "app/api/queryClient";
import { BrowserRouter } from 'react-router';
import FontProvider from './FontProvider';
import ThemeProvider from './ThemeProvider';

export const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <FontProvider>
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        </FontProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};