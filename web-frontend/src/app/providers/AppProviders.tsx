import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from "app/api/queryClient";
import { BrowserRouter } from 'react-router';
import FontProvider from './FontProvider';
import ThemeProvider from './ThemeProvider';
import BlockedProvider from './BlockedProvider';
import ChatDataProvider from './ChatDataProvider';

export const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <FontProvider>
          <ChatDataProvider>
            <QueryClientProvider client={queryClient}>
              <BlockedProvider>
                {children}
              </BlockedProvider>
            </QueryClientProvider>
          </ChatDataProvider>
        </FontProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};