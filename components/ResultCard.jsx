'use client'

import { useEffect, useRef } from 'react'
import './ResultCard.css'

export default function ResultCard({ result, imageFile, onHorizonChange, currentHorizon }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (canvasRef.current) {
      drawChart()
    }
  }, [result])

  const drawChart = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const width = canvas.width
    const height = canvas.height
    const centerX = width / 2
    const centerY = height / 2
    const radius = 60

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Background glow effect based on probability
    const bgGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius + 20)
    if (result.probability < 30) {
      bgGradient.addColorStop(0, 'rgba(16, 185, 129, 0.1)')
      bgGradient.addColorStop(1, 'rgba(16, 185, 129, 0.05)')
    } else if (result.probability < 60) {
      bgGradient.addColorStop(0, 'rgba(245, 158, 11, 0.1)')
      bgGradient.addColorStop(1, 'rgba(245, 158, 11, 0.05)')
    } else {
      bgGradient.addColorStop(0, 'rgba(239, 68, 68, 0.1)')
      bgGradient.addColorStop(1, 'rgba(239, 68, 68, 0.05)')
    }
    
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius + 20, 0, 2 * Math.PI)
    ctx.fillStyle = bgGradient
    ctx.fill()

    // Background circle
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
    ctx.strokeStyle = '#D6E8F5'
    ctx.lineWidth = 8
    ctx.stroke()

    // Progress circle
    const prob = result.probability / 100
    const startAngle = -Math.PI / 2
    const endAngle = startAngle + prob * 2 * Math.PI

    const gradient = ctx.createLinearGradient(0, 0, width, height)
    if (result.probability < 30) {
      gradient.addColorStop(0, '#10B981')  // Bright green
      gradient.addColorStop(1, '#059669')  // Darker green
    } else if (result.probability < 60) {
      gradient.addColorStop(0, '#F59E0B')  // Bright amber
      gradient.addColorStop(1, '#D97706')  // Darker amber
    } else {
      gradient.addColorStop(0, '#EF4444')  // Bright red
      gradient.addColorStop(1, '#DC2626')  // Darker red
    }

    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, startAngle, endAngle)
    ctx.strokeStyle = gradient
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ctx.stroke()

    // Center text
    let textColor = '#0D2347'  // Default dark color
    if (result.probability < 30) {
      textColor = '#10B981'  // Green
    } else if (result.probability < 60) {
      textColor = '#F59E0B'  // Amber
    } else {
      textColor = '#EF4444'  // Red
    }
    
    ctx.fillStyle = textColor
    ctx.font = 'bold 36px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`${result.probability}%`, centerX, centerY)

    ctx.fillStyle = '#718096'
    ctx.font = '12px Arial'
    ctx.fillText('Probabilitas Hujan', centerX, centerY + 35)
  }

  const riskLevel = result.risk_level
  const riskColor = result.risk_color
  const riskEmoji = result.risk_emoji
  
  // Get background animation class based on risk level
  const getBackgroundAnimation = () => {
    if (riskLevel === 'RENDAH') return 'bg-sunny'
    if (riskLevel === 'SEDANG') return 'bg-warning'
    if (riskLevel === 'TINGGI') return 'bg-rainy'
    return 'bg-neutral'
  }

  return (
    <div className={`result-card fade-in ${getBackgroundAnimation()}`}>
      <div className="result-header">
        <h2>📊 Hasil Prediksi</h2>
        <span className="timestamp">
          {new Date(result.timestamp).toLocaleTimeString('id-ID')}
        </span>
        {result.horizon && (
          <span className="horizon-badge">+{result.horizon} jam</span>
        )}
      </div>

      {/* Main Result Display */}
      <div className="result-main">
        <div className="probability-circle">
          {/* Weather Animation Container */}
          <div className={`weather-animation ${getBackgroundAnimation()}`}>
            {result.probability >= 60 && (
              <div className="rain-container">
                {[...Array(20)].map((_, i) => (
                  <div key={i} className="raindrop" style={{ 
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 0.5}s`
                  }}></div>
                ))}
              </div>
            )}
            
            {result.probability >= 30 && result.probability < 60 && (
              <div className="cloud-container">
                <div className="cloud cloud-1"></div>
                <div className="cloud cloud-2"></div>
              </div>
            )}
            
            {result.probability < 30 && (
              <div className="sun-container">
                <div className="sun"></div>
                <div className="sun-rays"></div>
              </div>
            )}
          </div>
          
          <canvas ref={canvasRef} width={200} height={200}></canvas>
          
          {/* Threshold Indicator */}
          <div className="threshold-indicator">
            <div className="threshold-scale">
              <div className="threshold-range rendah">
                <span>0%</span>
                <label>Rendah</label>
                <span>30%</span>
              </div>
              <div className="threshold-range sedang">
                <span>30%</span>
                <label>Sedang</label>
                <span>60%</span>
              </div>
              <div className="threshold-range tinggi">
                <span>60%</span>
                <label>Tinggi</label>
                <span>100%</span>
              </div>
            </div>
            <div className="threshold-marker" style={{ left: `${result.probability}%` }}>
              <div className="marker-dot" style={{ backgroundColor: riskColor }}></div>
            </div>
          </div>
        </div>

        <div className="risk-section">
          <div className="risk-badge" style={{ borderColor: riskColor }}>
            <span className="risk-emoji">{riskEmoji}</span>
            <div>
              <p className="risk-title">Tingkat Risiko</p>
              <p className="risk-level" style={{ color: riskColor }}>
                {riskLevel}
              </p>
            </div>
          </div>

          {riskLevel === 'RENDAH' && (
            <p className="risk-description">
              ✅ Probabilitas hujan rendah dalam +{result.horizon} jam. Cuaca cerah diperkirakan akan berlanjut.
            </p>
          )}
          {riskLevel === 'SEDANG' && (
            <p className="risk-description">
              ⚠️ Probabilitas hujan sedang dalam +{result.horizon} jam. Bersiaplah untuk kemungkinan hujan yang akan datang.
            </p>
          )}
          {riskLevel === 'TINGGI' && (
            <p className="risk-description">
              🌧️ Probabilitas hujan tinggi dalam +{result.horizon} jam. Disarankan membawa payung atau tetap di dalam ruangan.
            </p>
          )}
        </div>
      </div>

      {/* Horizon Selection */}
      {onHorizonChange && (
        <div className="horizon-selection">
          <h3>🔮 Ubah Horizon Prediksi</h3>
          <div className="horizon-buttons">
            <button
              className={`horizon-btn ${currentHorizon === 1 ? 'active' : ''}`}
              onClick={() => onHorizonChange(1)}
            >
              1 Jam
            </button>
            <button
              className={`horizon-btn ${currentHorizon === 3 ? 'active' : ''}`}
              onClick={() => onHorizonChange(3)}
            >
              3 Jam
            </button>
            <button
              className={`horizon-btn ${currentHorizon === 6 ? 'active' : ''}`}
              onClick={() => onHorizonChange(6)}
            >
              6 Jam
            </button>
          </div>
        </div>
      )}

      {/* Model Info */}
      <div className="model-info">
        <p>
          <strong>Model:</strong> CNN-LSTM Hybrid (MobileNetV2 + LSTM) <br />
          <strong>Akurasi:</strong> 85%+ <br />
        </p>
      </div>
    </div>
  )
}
