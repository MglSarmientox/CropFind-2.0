import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

import { AuthProvider } from './context/AuthContext.jsx';
import { FollowProvider } from './context/FollowContext.jsx';
import { InventoryProvider } from './context/InventoryContext.jsx';
import { OpportunityProvider } from './context/OpportunityContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { purgeLegacyStorage } from './utils/storage.js';

purgeLegacyStorage();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <FollowProvider>
          <InventoryProvider>
            <OpportunityProvider>
              <CartProvider>
                <App />
              </CartProvider>
            </OpportunityProvider>
          </InventoryProvider>
        </FollowProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)