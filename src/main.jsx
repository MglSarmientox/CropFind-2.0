import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

import { AuthProvider } from './context/AuthContext.jsx';
import { FollowProvider } from './context/FollowContext.jsx';
import { ApplicationProvider } from './context/ApplicationContext.jsx';
import { OpportunityProvider } from './context/OpportunityContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ApplicationProvider>
          <FollowProvider>
            <OpportunityProvider>
              <App />
            </OpportunityProvider>
          </FollowProvider>
        </ApplicationProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)