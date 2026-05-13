import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from "app/api/query-client";
import { BrowserRouter } from 'react-router';

import { 
  ThemeProvider, 
  FontProvider, 
  ChatDataProvider, 
  BlockedProvider 
} from "./index"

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