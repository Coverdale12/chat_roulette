import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './ui/app.tsx'
import "sass/core/_reset.scss"
import { AppProviders } from './providers/app-providers'


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>
)
