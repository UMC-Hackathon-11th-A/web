import { createElement, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './shared/styles/tokens.css'
import App from './App.tsx'
import { AppFramePreview } from './pages/preview/AppFramePreview'
import { ComponentPreview } from './pages/preview/ComponentPreview'

const pathname = window.location.pathname.replace(/\/$/, '')
const previews = new Map([
  ['/components', ComponentPreview],
  ['/components/frame', AppFramePreview],
])
const Preview = previews.get(pathname) ?? App

createRoot(document.getElementById('root')!).render(
  <StrictMode>{createElement(Preview)}</StrictMode>,
)
