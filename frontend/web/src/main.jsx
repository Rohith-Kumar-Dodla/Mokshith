import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { heroImage } from './pages/Home/catalog'
import './index.css'

if (window.location.pathname === '/') {
  const preload = document.createElement('link')
  preload.rel = 'preload'
  preload.as = 'image'
  preload.href = window.matchMedia(heroImage.media).matches ? heroImage.small : heroImage.large
  preload.setAttribute('fetchpriority', 'high')
  document.head.append(preload)
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
