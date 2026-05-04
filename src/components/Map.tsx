'use client'

import { useState, useEffect } from 'react'
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api'

interface Profile {
  id: string
  name: string
  email?: string
  phoneNumber?: string
  locations: Array<{
    id: string
    name: string
    latitude: number
    longitude: number
  }>
}

interface MapMarker {
  profile: Profile
  location: {
    id: string
    name: string
    latitude: number
    longitude: number
  }
}

const containerStyle = {
  width: '100%',
  height: '100vh'
}

const center = {
  lat: 0,
  lng: 0
}

export function Map() {
  const [markers, setMarkers] = useState<MapMarker[]>([])
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null)
  const [mapCenter, setMapCenter] = useState(center)
  const [mapZoom, setMapZoom] = useState(2)

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const response = await fetch('/api/profiles')
        if (!response.ok) throw new Error('Failed to fetch profiles')
        const profiles: Profile[] = await response.json()
        
        const newMarkers = profiles.flatMap(profile =>
          profile.locations.map(location => ({
            profile,
            location,
          }))
        )

        setMarkers(newMarkers)

        // If we have markers, center the map on the first one
        if (newMarkers.length > 0) {
          setMapCenter({
            lat: newMarkers[0].location.latitude,
            lng: newMarkers[0].location.longitude,
          })
          setMapZoom(12)
        }
      } catch (error) {
        console.error('Error fetching profiles:', error)
      }
    }

    fetchProfiles()
  }, [])

  return (
    <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={mapCenter}
        zoom={mapZoom}
      >
        {markers.map((marker) => (
          <Marker
            key={`${marker.profile.id}-${marker.location.id}`}
            position={{
              lat: marker.location.latitude,
              lng: marker.location.longitude,
            }}
            onClick={() => setSelectedMarker(marker)}
          />
        ))}

        {selectedMarker && (
          <InfoWindow
            position={{
              lat: selectedMarker.location.latitude,
              lng: selectedMarker.location.longitude,
            }}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div>
              <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                {selectedMarker.profile.name}
              </h3>
              <p style={{ marginBottom: '0.25rem' }}>
                Location: {selectedMarker.location.name}
              </p>
              {selectedMarker.profile.email && (
                <p style={{ marginBottom: '0.25rem' }}>
                  Email: {selectedMarker.profile.email}
                </p>
              )}
              {selectedMarker.profile.phoneNumber && (
                <p>Phone: {selectedMarker.profile.phoneNumber}</p>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </LoadScript>
  )
} 