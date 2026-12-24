import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/vazirmatn/index.css'
import '@fontsource/bodoni-moda/400.css'
import './styles.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
