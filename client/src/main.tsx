// Entry point for the client application.
// This file bootstraps React and mounts the top-level `App` component into the DOM.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './index.css'

// Mount the React application into the element with id "root".
// StrictMode is enabled to help detect potential problems during development.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* The top-level App component. Add global providers (Auth, Theme, Intl) here if needed. */}
    <App />
  </StrictMode>
)
