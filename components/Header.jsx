'use client'

import './Header.css'

export default function Header({ hidden = false }) {
  return (
    <header className={`app-header ${hidden ? 'hidden' : ''}`}>
      <div className="header-content">
        <div className="logo-section">
          <div className="logo-icon">☁️</div>
          <div>
            <h1>SiagaHujan</h1>
          </div>
        </div>
        <div className="header-info">
          <span className="badge">Real-time</span>
        </div>
      </div>
    </header>
  )
}
