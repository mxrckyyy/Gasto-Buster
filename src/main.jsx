import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
// Tokens first: the theme layer in index.css references these variables.
import './styles/tokens.css';
import App from './App.jsx';
import { ExpenseProvider } from './context/ExpenseContext.jsx';
import './index.css';

async function configureNativeStatusBar() {
  if (!Capacitor.isNativePlatform()) return;

  try {
    // Keep web content below the Android status bar and match the app theme.
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: '#0A0A0B' });
    await StatusBar.setStyle({ style: Style.Dark });
  } catch {
    // Non-fatal: web/PWA behavior and layout remain usable without plugin support.
  }
}

void configureNativeStatusBar();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ExpenseProvider>
      <App />
    </ExpenseProvider>
  </StrictMode>
);
