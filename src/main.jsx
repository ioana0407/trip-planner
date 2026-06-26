import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/shared/shared.css'
import './styles/shared/layout.css'
import './styles/shared/index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)