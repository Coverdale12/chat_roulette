import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from "app/api/query-client";
import { BrowserRouter } from 'react-router';
import FontProvider from './font-provider';
import ThemeProvider from './theme-provider';
import BlockedProvider from './blocked-provider';
import ChatDataProvider from './chat-data-provider';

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