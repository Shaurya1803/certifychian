import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThirdwebProvider } from '@thirdweb-dev/react';
import { Polygon, Mumbai } from '@thirdweb-dev/chains';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';

const clientId = 'PASTE_YOUR_CLIENT_ID_HERE'; // Replace with your actual Client ID

// You can switch between Mumbai (free testnet) and Polygon (mainnet)
const activeChain = Mumbai; // Change to Polygon for mainnet

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThirdwebProvider
      activeChain={activeChain}
      clientId={clientId}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThirdwebProvider>
  </StrictMode>
);