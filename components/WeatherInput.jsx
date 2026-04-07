'use client'

import { useState, useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import './WeatherInput.css'
import dynamic from 'next/dynamic'
import { useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

// Dynamically import map components to avoid SSR issues
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false })
const CircleMarker = dynamic(() => import('react-leaflet').then(mod => mod.CircleMarker), { ssr: false })

// Click handler component
function ClickHandler({ onLocationChange, setSelected }) {
  if (typeof window === 'undefined') return null

  try {
    const mapEvents = useMapEvents({
      click(e) {
        const lat = e.latlng.lat
        const lon = e.latlng.lng
        setSelected({ lat, lon })
        const name = `Lat ${lat.toFixed(4)}, Lon ${lon.toFixed(4)}`
        onLocationChange({ lat, lon, name })
        toast.success('Lokasi dipilih dari peta')
      },
    })
    return null
  } catch (error) {
    return null
  }
}

// allow user to pick location by clicking on map
export default function WeatherInput({ location, onLocationChange, disabled }) {
  const [selected, setSelected] = useState({ lat: location.lat, lon: location.lon })
  const [usingGeo, setUsingGeo] = useState(false)
  const mapRef = useRef(null)

  useEffect(() => {
    setSelected({ lat: location.lat, lon: location.lon })
  }, [location.lat, location.lon])

  const useMyLocation = () => {
    if (!navigator.geolocation) return toast.error('Geolocation tidak tersedia')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude, name: 'My Location' }
        setUsingGeo(true)
        onLocationChange(loc)
        toast.success('Lokasi perangkat dipilih')
      },
      () => toast.error('Gagal mendapatkan lokasi perangkat')
    )
  }

  const [query, setQuery] = useState('')

  const searchLocation = async () => {
    if (!query) return
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
      const res = await axios.get(url)
      if (res.data && res.data.length > 0) {
        const first = res.data[0]
        const lat = parseFloat(first.lat)
        const lon = parseFloat(first.lon)
        setSelected({ lat, lon })
        onLocationChange({ lat, lon, name: first.display_name })
        // pan map
        if (mapRef.current) mapRef.current.setView([lat, lon], 10)
        toast.success('Lokasi diperbarui dari pencarian')
      } else {
        toast.error('Lokasi tidak ditemukan')
      }
    } catch (e) {
      toast.error('Gagal mencari lokasi')
    }
  }

  return (
    <div className="weather-input">
      <label className="form-label">Lokasi</label>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <input
          type="text"
          placeholder="Ketik kota atau koordinat"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, padding: 8, borderRadius: 6, border: '1px solid rgba(15,23,42,0.06)' }}
        />
        <button type="button" onClick={searchLocation} className="use-geo">Cari</button>
        <button type="button" onClick={useMyLocation} disabled={disabled} className="use-geo">Gunakan Lokasi Saya</button>
      </div>

      <div style={{ color: '#475569', fontSize: 14, marginBottom: 8 }}>{location?.name || 'Belum ada lokasi dipilih'}</div>

      <div className="map-box">
        <MapContainer center={[selected.lat || -6.2088, selected.lon || 106.8456]} zoom={6} style={{ width: '100%', height: '300px' }} whenCreated={(map) => (mapRef.current = map)}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <ClickHandler onLocationChange={onLocationChange} setSelected={setSelected} />
          {selected.lat && (
            <CircleMarker center={[selected.lat, selected.lon]} radius={8} pathOptions={{ color: '#2563eb' }} />
          )}
        </MapContainer>
      </div>
    </div>
  )
}
