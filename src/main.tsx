import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './shared/styles/tokens.css'
import App from './App.tsx'
import { ComponentPreview } from './pages/ComponentPreview'

const isComponentPreview =
  window.location.pathname.replace(/\/$/, '') === '/components'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isComponentPreview ? <ComponentPreview /> : <App />}
  </StrictMode>,
)
