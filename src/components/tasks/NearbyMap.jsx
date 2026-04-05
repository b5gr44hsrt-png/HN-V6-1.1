import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '@/lib/constants';
import { haversineKm } from '@/api/localStore';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Search, LocateFixed, Loader2, X, MapPin, Zap } from 'lucide-react';

// ── Fix default Leaflet marker icons ─────────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function makeIcon(color = '#16a34a', urgent = false) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0C6.27 0 0 6.27 0 14c0 9.33 14 22 14 22S28 23.33 28 14C28 6.27 21.73 0 14 0z"
        fill="${urgent ? '#f97316' : color}" stroke="white" stroke-width="2"/>
      <circle cx="14" cy="14" r="6" fill="white" opacity="0.9"/>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -38],
  });
}

const userIcon = L.divIcon({
  html: `<div style="width:16px;height:16px;background:#16a34a;border:3px solid white;border-radius:50%;box-shadow:0 0 0 3px rgba(22,163,74,0.3)"></div>`,
  className: '',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, zoom || map.getZoom(), { duration: 1.2 });
  }, [center, zoom]);
  return null;
}

function MapCenterTracker({ onCenterChange }) {
  useMapEvents({
    moveend: (e) => {
      const c = e.target.getCenter();
      onCenterChange({ lat: c.lat, lng: c.lng });
    },
  });
  return null;
}

async function geocodeAddress(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=de,at,ch`;
  const res = await fetch(url, { headers: { 'Accept-Language': 'de' } });
  return res.json();
}

export default function NearbyMap({ tasks, userLat, userLng, radius = 10 }) {
  const allTasks = tasks.filter(t => t.location_lat && t.location_lng);

  const [mapCenter, setMapCenter] = useState(
    userLat && userLng ? { lat: userLat, lng: userLng } : { lat: 51.1657, lng: 10.4515 }
  );
  const [flyTo, setFlyTo]           = useState(null);
  const [flyZoom, setFlyZoom]       = useState(null);
  const [query, setQuery]           = useState('');
  const [results, setResults]       = useState([]);
  const [searching, setSearching]   = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef                   = useRef(null);
  const [searchPin, setSearchPin]   = useState(null);

  const activeLat = searchPin?.lat ?? userLat;
  const activeLng = searchPin?.lng ?? userLng;

  const nearbyTasks = allTasks.filter(t => {
    if (!activeLat || !activeLng) return true;
    return haversineKm(activeLat, activeLng, t.location_lat, t.location_lng) <= radius;
  }).map(t => ({
    ...t,
    _distKm: activeLat && activeLng
      ? haversineKm(activeLat, activeLng, t.location_lat, t.location_lng)
      : null,
  }));

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setShowResults(true);
    try {
      const data = await geocodeAddress(query);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSelectResult = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    setSearchPin({ lat, lng, label: result.display_name.split(',').slice(0, 2).join(',') });
    setFlyTo([lat, lng]);
    setFlyZoom(13);
    setQuery(result.display_name.split(',')[0]);
    setShowResults(false);
    setResults([]);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setShowResults(false);
    setSearchPin(null);
    if (userLat && userLng) { setFlyTo([userLat, userLng]); setFlyZoom(12); }
  };

  const flyToUser = () => {
    if (userLat && userLng) {
      setFlyTo([userLat, userLng]);
      setFlyZoom(13);
      setSearchPin(null);
      setQuery('');
    }
  };

  useEffect(() => {
    const handler = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initialCenter = userLat && userLng ? [userLat, userLng] : [51.1657, 10.4515];

  return (
    <div className="rounded-2xl overflow-hidden border border-border shadow-sm relative" style={{ height: 560 }}>
      {/* Search bar overlay */}
      <div className="absolute z-[1000] top-3 left-1/2 -translate-x-1/2 w-[min(90%,440px)]" ref={searchRef}>
        <div className="relative">
          <form onSubmit={handleSearch}>
            <div className="flex items-center bg-white rounded-xl shadow-lg border border-border overflow-hidden">
              <Search className="w-4 h-4 text-muted-foreground ml-3 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={e => { setQuery(e.target.value); if (e.target.value.length > 2) setShowResults(true); }}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleSearch(); } }}
                placeholder="Ort, Adresse oder Stadtteil suchen..."
                className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent"
              />
              {query && (
                <button type="button" onClick={clearSearch} className="p-2 text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              )}
              <button type="submit" className="px-3 py-2.5 bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors h-full">
                {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Suchen'}
              </button>
            </div>
          </form>
          {showResults && results.length > 0 && (
            <div className="absolute top-full mt-1 left-0 right-0 bg-white rounded-xl shadow-xl border border-border overflow-hidden max-h-48 overflow-y-auto">
              {results.map((r, i) => (
                <button key={i} onClick={() => handleSelectResult(r)}
                  className="w-full text-left px-4 py-2.5 text-sm hover:bg-secondary transition-colors border-b border-border/50 last:border-0 flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{r.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {userLat && (
        <button onClick={flyToUser}
          className="absolute z-[1000] bottom-10 right-3 bg-white rounded-xl shadow-lg border border-border p-2.5 hover:bg-secondary transition-colors"
          title="Zu meinem Standort">
          <LocateFixed className="w-5 h-5 text-primary" />
        </button>
      )}

      <div className="absolute z-[1000] bottom-10 left-3 bg-white rounded-xl shadow-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground">
        {nearbyTasks.length} Aufträge im Umkreis
      </div>

      <MapContainer
        center={initialCenter}
        zoom={userLat && userLng ? 12 : 6}
        className="h-full w-full"
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {flyTo && <MapController center={flyTo} zoom={flyZoom} />}
        <MapCenterTracker onCenterChange={setMapCenter} />

        {userLat && userLng && (
          <>
            <Marker position={[userLat, userLng]} icon={userIcon}>
              <Popup><p className="text-sm font-semibold text-primary">📍 Mein Standort</p></Popup>
            </Marker>
            <Circle
              center={[userLat, userLng]}
              radius={radius * 1000}
              pathOptions={{ color: '#16a34a', fillColor: '#16a34a', fillOpacity: 0.05, dashArray: '6 4', weight: 1.5 }}
            />
          </>
        )}

        {searchPin && (
          <>
            <Marker position={[searchPin.lat, searchPin.lng]} icon={makeIcon('#3b82f6')}>
              <Popup><p className="text-sm font-semibold text-blue-600">🔍 {searchPin.label}</p></Popup>
            </Marker>
            <Circle
              center={[searchPin.lat, searchPin.lng]}
              radius={radius * 1000}
              pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.05, dashArray: '6 4', weight: 1.5 }}
            />
          </>
        )}

        {nearbyTasks.map(task => {
          const category = CATEGORIES.find(c => c.value === task.category);
          return (
            <Marker
              key={task.id}
              position={[task.location_lat, task.location_lng]}
              icon={makeIcon('#16a34a', task.is_urgent)}
            >
              <Popup maxWidth={220}>
                <div className="min-w-[190px] py-1">
                  {task.is_urgent && (
                    <div className="flex items-center gap-1 text-orange-600 text-xs font-semibold mb-2">
                      <Zap className="w-3 h-3" /> Express / Sofort
                    </div>
                  )}
                  <p className="font-bold text-sm text-gray-900 leading-tight mb-1">{task.title}</p>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-base">{category?.icon}</span>
                    <span className="text-xs text-gray-500">{category?.label}</span>
                  </div>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                    <MapPin className="w-3 h-3" /> {task.location_district}
                  </p>
                  {task._distKm !== null && (
                    <p className="text-xs font-semibold text-green-600 mb-2">
                      📏 {task._distKm.toFixed(1)} km entfernt
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-900">
                      {task.price_type === 'verhandlungsbasis' ? 'VB' : `${task.price_amount}€${task.price_type === 'stundenlohn' ? '/Std.' : ''}`}
                    </span>
                    <Link to={`/auftrag/${task.id}`}
                      className="text-xs bg-green-600 text-white px-2.5 py-1 rounded-lg font-medium hover:bg-green-700 transition-colors">
                      Ansehen →
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
