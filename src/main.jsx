import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
// --- SITE GUARD (zum Entfernen: diese Zeile + <SiteGuard>…</SiteGuard> unten löschen) ---
import SiteGuard from '@/components/SiteGuard.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteGuard>
      <App />
    </SiteGuard>
  </React.StrictMode>
)
