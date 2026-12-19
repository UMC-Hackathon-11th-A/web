import { createElement, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './shared/styles/tokens.css'
import App from './App.tsx'
import { restoreSession } from './shared/api/authSession'

const pathname = window.location.pathname.replace(/\/$/, '')

async function render() {
  const Page = pathname === '/components'
    ? (await import('./pages/preview/ComponentPreview')).ComponentPreview
    : pathname === '/components/frame'
      ? (await import('./pages/preview/AppFramePreview')).AppFramePreview
      : App

  if (Page === App && pathname !== '/signup') void restoreSession()

  createRoot(document.getElementById('root')!).render(
    <StrictMode>{createElement(Page)}</StrictMode>,
  )
}

void render()
