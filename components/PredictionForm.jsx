'use client'

import { useState, useRef, useEffect } from 'react'
import toast from 'react-hot-toast'
import WeatherInput from './WeatherInput'
import './PredictionForm.css'

export default function PredictionForm({ onSubmit, loading }) {
  const [currentStep, setCurrentStep] = useState(1)
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [location, setLocation] = useState({ lat: -6.2088, lon: 106.8456, name: 'Jakarta' })
  const [horizon, setHorizon] = useState(1) // hours ahead
  const [isTransitioning, setIsTransitioning] = useState(false)
  const fileInputRef = useRef(null)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraStream, setCameraStream] = useState(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    return () => {
      // cleanup camera stream on unmount
      if (cameraStream) {
        cameraStream.getTracks().forEach(t => t.stop())
      }
    }
  }, [cameraStream])

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validasi ukuran
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Ukuran file tidak boleh lebih dari 10MB', { icon: '❌' })
      return
    }

    // Validasi format
    if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(file.type)) {
      toast.error('Format file tidak didukung. Gunakan PNG, JPG, GIF, atau WEBP', { icon: '❌' })
      return
    }

    setImage(file)
    const reader = new FileReader()
    reader.onload = (e) => setImagePreview(e.target?.result)
    reader.readAsDataURL(file)
    toast.success('Gambar berhasil dimuat', { icon: '✅' })
  }

  const openCamera = async () => {
    try {
      let stream
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      } catch (inner) {
        console.warn('facingMode failed, falling back', inner)
        stream = await navigator.mediaDevices.getUserMedia({ video: true })
      }
      setCameraStream(stream)
      setCameraOpen(true)
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        const playPromise = videoRef.current.play()
        if (playPromise && playPromise.catch) {
          playPromise.catch(e => console.warn('play() failed', e))
        }
      }
    } catch (err) {
      toast.error(`Gagal membuka kamera: ${err.message}`)
      console.error('openCamera error', err)
    }
  }

  const closeCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(t => t.stop())
      setCameraStream(null)
    }
    setCameraOpen(false)
  }

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) {
      console.error('capturePhoto: missing refs')
      return
    }
    const video = videoRef.current
    const canvas = canvasRef.current
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      console.error('capturePhoto: video dimensions not ready')
      return
    }
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(blob => {
      if (!blob) {
        console.error('capturePhoto: toBlob returned null')
        return
      }
      const file = new File([blob], 'camera.jpg', { type: 'image/jpeg' })
      setImage(file)
      const url = URL.createObjectURL(blob)
      setImagePreview(url)
      toast.success('Foto berhasil diambil', { icon: '✅' })
      closeCamera()
    }, 'image/jpeg')
  }

  const handleLocationChange = (loc) => {
    setLocation(loc)
    toast.success(`Lokasi berubah ke ${loc.name}`, { icon: '📍' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!image) {
      toast.error('Silakan upload gambar terlebih dahulu', { icon: '⚠️' })
      return
    }

    if (!location.lat || !location.lon) {
      toast.error('Lokasi belum dipilih', { icon: '⚠️' })
      return
    }

    const formData = new FormData()
    formData.append('image', image)
    formData.append('latitude', location.lat)
    formData.append('longitude', location.lon)
    formData.append('horizon', horizon)
    formData.append('weather_source', 'api')

    onSubmit(formData)
  }

  const nextStep = () => {
    if (currentStep < 3) {
      setIsTransitioning(true)
      setTimeout(() => {
        setCurrentStep(currentStep + 1)
        setIsTransitioning(false)
      }, 150)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setIsTransitioning(true)
      setTimeout(() => {
        setCurrentStep(currentStep - 1)
        setIsTransitioning(false)
      }, 150)
    }
  }

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1: return !!image
      case 2: return !!location.lat && !!location.lon
      case 3: return true
      default: return false
    }
  }

  return (
    <div className="prediction-form-container">
      {/* Step Progress Indicator */}
      <div className="step-progress">
        <div className="progress-line">
          <div
            className="progress-fill"
            style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
          ></div>
        </div>
        <div className="step-indicators">
          {[1, 2, 3].map((step) => (
            <div key={step} className={`step-indicator ${step < currentStep ? 'completed' : step === currentStep ? 'active' : 'pending'}`}>
              {step < currentStep ? '✓' : step}
            </div>
          ))}
        </div>
        <div className="step-labels">
          <span className={currentStep >= 1 ? 'active' : ''}>Upload</span>
          <span className={currentStep >= 2 ? 'active' : ''}>Lokasi</span>
          <span className={currentStep >= 3 ? 'active' : ''}>Horizon</span>
        </div>
      </div>

      {/* Step Content */}
      <div className="step-content">
        {/* Step 1: Upload */}
        {currentStep === 1 && (
          <div className={`step-panel ${isTransitioning ? 'step-enter' : ''}`}>
            <div className="step-header">
              <h2>Upload Gambar Langit</h2>
              <p>Unggah foto langit untuk analisis cuaca</p>
            </div>

            <div className="upload-section">
              <div className="upload-controls">
                <button type="button" className="camera-button" onClick={openCamera}>
                  📷 Ambil Foto
                </button>
              </div>

              <div
                className={`image-upload-box ${imagePreview ? 'has-image' : ''}`}
                onClick={() => fileInputRef.current?.click()}
              >
                {imagePreview ? (
                  <div className="image-preview">
                    <img src={imagePreview} alt="Preview" />
                    <div className="overlay">
                      <span>Klik untuk ubah gambar</span>
                    </div>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <div className="upload-icon">☁️</div>
                    <p>Drag & drop atau klik untuk upload</p>
                    <small>Format: PNG, JPG, GIF, WEBP (Max 10MB)</small>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={loading}
                  style={{ display: 'none' }}
                />
              </div>

              {/* camera overlay */}
              {cameraOpen && (
                <div className="camera-overlay">
                  <video ref={videoRef} className="camera-video" playsInline></video>
                  <div className="camera-controls">
                    <button type="button" onClick={capturePhoto}>📸</button>
                    <button type="button" onClick={closeCamera}>✕</button>
                  </div>
                </div>
              )}
              <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
            </div>
          </div>
        )}

        {/* Step 2: Location */}
        {currentStep === 2 && (
          <div className={`step-panel ${isTransitioning ? 'step-enter' : ''}`}>
            <div className="step-header">
              <h2>Tentukan Lokasi</h2>
              <p>Pilih lokasi untuk prediksi cuaca</p>
            </div>

            <div className="location-section">
              <WeatherInput
                location={location}
                onLocationChange={handleLocationChange}
                disabled={loading}
              />
            </div>
          </div>
        )}

        {/* Step 3: Horizon */}
        {currentStep === 3 && (
          <div className={`step-panel ${isTransitioning ? 'step-enter' : ''}`}>
            <div className="step-header">
              <h2>Horizon Prediksi</h2>
              <p>Seberapa jauh ke depan prediksi dibutuhkan?</p>
            </div>

            <div className="horizon-section">
              <div className="horizon-cards">
                <button
                  type="button"
                  className={`horizon-card ${horizon === 1 ? 'active' : ''}`}
                  onClick={() => setHorizon(1)}
                  disabled={loading}
                >
                  <div className="card-icon">⚡</div>
                  <div className="card-title">+1 Jam</div>
                  <div className="card-desc">Cepat & Akurat</div>
                </button>

                <button
                  type="button"
                  className={`horizon-card ${horizon === 3 ? 'active' : ''}`}
                  onClick={() => setHorizon(3)}
                  disabled={loading}
                >
                  <div className="card-icon">🕒</div>
                  <div className="card-title">+3 Jam</div>
                  <div className="card-desc">Menengah</div>
                </button>

                <button
                  type="button"
                  className={`horizon-card ${horizon === 6 ? 'active' : ''}`}
                  onClick={() => setHorizon(6)}
                  disabled={loading}
                >
                  <div className="card-icon">🌙</div>
                  <div className="card-title">+6 Jam</div>
                  <div className="card-desc">Jangka Jauh</div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="step-navigation">
        {currentStep > 1 && (
          <button
            type="button"
            className="nav-button back-button"
            onClick={prevStep}
            disabled={loading}
          >
            ← Kembali
          </button>
        )}

        <div className="nav-spacer"></div>

        {currentStep < 3 ? (
          <button
            type="button"
            className={`nav-button next-button ${!canProceedToNext() ? 'disabled' : ''}`}
            onClick={nextStep}
            disabled={!canProceedToNext() || loading}
          >
            Lanjut →
          </button>
        ) : (
          <button
            type="button"
            className={`nav-button predict-button ${loading ? 'loading' : ''}`}
            onClick={handleSubmit}
            disabled={!canProceedToNext() || loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Memproses...
              </>
            ) : (
              <>
                ⚡ Prediksi Sekarang
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
