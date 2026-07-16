import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { registerSlackRouteAdapter } from './lib/protoKitAdapter'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Register the URL/scroll adapter with the proto-kit comment surface. Deferred
// via requestAnimationFrame so the surface's own IIFE has time to run + publish
// window.protoKitComments before we hand it an adapter to register.
registerSlackRouteAdapter()
