import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { Checkout } from './Checkout'
import { registerSlackRouteAdapter } from './lib/protoKitAdapter'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Checkout />
  </StrictMode>,
)

registerSlackRouteAdapter()
