import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import AuthProvider from './features/auth/AuthContext.jsx' // AuthProviderをインポート

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* ↓↓ このように<App />を<AuthProvider>で囲みます ↓↓ */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
)