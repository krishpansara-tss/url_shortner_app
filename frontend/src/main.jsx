import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

try {
  localStorage.removeItem('theme')
} catch {
  // ignore storage access errors
}
document.documentElement.removeAttribute('data-theme')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
