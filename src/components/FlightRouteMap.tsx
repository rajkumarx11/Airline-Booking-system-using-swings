import React, { useState, useEffect, useRef } from 'react';
import {
  Plane,
  MapPin,
  Compass,
  Navigation,
  Globe,
  Layers,
  Search,
  Plus,
  Minus,
  Maximize2,
  Minimize2,
  Crosshair,
  Radio,
  Eye,
  Info
} from 'lucide-react';

interface FlightRouteMapProps {
  sourceCity: string;
  destCity: string;
  airline?: string;
  flightId?: string;
  duration?: string;
  price?: number;
}

export type MapStyle = 'google-satellite' | 'google-roadmap' | 'google-hybrid' | 'google-terrain';

// Geographic Coordinates (Latitude, Longitude) for Real Google Map Tiles
const CITY_COORDINATES: Record<
  string,
  { lat: number; lng: number; name: string; code: string; country: string }
> = {
  'Delhi (NCR)': { lat: 28.5562, lng: 77.1000, name: 'Delhi', code: 'DEL', country: 'India' },
  'Mumbai (Maharashtra)': { lat: 19.0896, lng: 72.8656, name: 'Mumbai', code: 'BOM', country: 'India' },
  'Bengaluru (Karnataka)': { lat: 13.1986, lng: 77.7066, name: 'Bengaluru', code: 'BLR', country: 'India' },
  'Kolkata (West Bengal)': { lat: 22.6520, lng: 88.4463, name: 'Kolkata', code: 'CCU', country: 'India' },
  'Chennai (Tamil Nadu)': { lat: 12.9941, lng: 80.1709, name: 'Chennai', code: 'MAA', country: 'India' },
  'Hyderabad (Telangana)': { lat: 17.2403, lng: 78.4294, name: 'Hyderabad', code: 'HYD', country: 'India' },
  'Goa (Mopa/Dabolim)': { lat: 15.3808, lng: 73.8313, name: 'Goa', code: 'GOI', country: 'India' },
  'Kochi (Kerala)': { lat: 10.1520, lng: 76.4019, name: 'Kochi', code: 'COK', country: 'India' },
  'Jaipur (Rajasthan)': { lat: 26.8242, lng: 75.8122, name: 'Jaipur', code: 'JAI', country: 'India' },
  'Ahmedabad (Gujarat)': { lat: 23.0772, lng: 72.6347, name: 'Ahmedabad', code: 'AMD', country: 'India' },
  'Pune (Maharashtra)': { lat: 18.5822, lng: 73.9197, name: 'Pune', code: 'PNQ', country: 'India' },
  'Srinagar (Jammu & Kashmir)': { lat: 33.9870, lng: 74.7741, name: 'Srinagar', code: 'SXR', country: 'India' },
  'Guwahati (Assam)': { lat: 26.1061, lng: 91.5859, name: 'Guwahati', code: 'GAU', country: 'India' },
  'Bagdogra (West Bengal)': { lat: 26.6812, lng: 88.3286, name: 'Bagdogra', code: 'IXB', country: 'India' },
  'Port Blair (Andaman & Nicobar)': { lat: 11.6412, lng: 92.7297, name: 'Port Blair', code: 'IXZ', country: 'India' },
  'Chandigarh (UT)': { lat: 30.6735, lng: 76.7885, name: 'Chandigarh', code: 'IXC', country: 'India' },
  'Lucknow (Uttar Pradesh)': { lat: 26.7606, lng: 80.8893, name: 'Lucknow', code: 'LKO', country: 'India' },
  'Varanasi (Uttar Pradesh)': { lat: 25.4524, lng: 82.8592, name: 'Varanasi', code: 'VNS', country: 'India' },
  'Amritsar (Punjab)': { lat: 31.7096, lng: 74.7973, name: 'Amritsar', code: 'ATQ', country: 'India' },
  'Indore (Madhya Pradesh)': { lat: 22.7217, lng: 75.8011, name: 'Indore', code: 'IDR', country: 'India' },
  'Bhubaneswar (Odisha)': { lat: 20.2444, lng: 85.8178, name: 'Bhubaneswar', code: 'BBI', country: 'India' },
  'Patna (Bihar)': { lat: 25.5913, lng: 85.0880, name: 'Patna', code: 'PAT', country: 'India' },
  'London': { lat: 51.4700, lng: -0.4543, name: 'London', code: 'LHR', country: 'UK' },
  'Dubai': { lat: 25.2532, lng: 55.3657, name: 'Dubai', code: 'DXB', country: 'UAE' },
  'Singapore': { lat: 1.3644, lng: 103.9915, name: 'Singapore', code: 'SIN', country: 'Singapore' },
  'Bangkok': { lat: 13.6900, lng: 100.7501, name: 'Bangkok', code: 'BKK', country: 'Thailand' },
  'Yangon': { lat: 16.8661, lng: 96.1951, name: 'Yangon', code: 'RGN', country: 'Myanmar' },
  'Sydney': { lat: -33.8688, lng: 151.2093, name: 'Sydney', code: 'SYD', country: 'Australia' },
  'Tokyo': { lat: 35.6762, lng: 139.6503, name: 'Tokyo', code: 'HND', country: 'Japan' },
};

// Google Tile Layer Endpoints
const GOOGLE_TILE_LAYERS: Record<MapStyle, { url: string; subdomains?: string[]; attribution: string }> = {
  'google-hybrid': {
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attribution: 'Map data ©2026 Google Imagery',
  },
  'google-satellite': {
    url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
    attribution: 'Map data ©2026 Google Imagery',
  },
  'google-roadmap': {
    url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    attribution: 'Map data ©2026 Google',
  },
  'google-terrain': {
    url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    attribution: 'Map data ©2026 Google Terrain',
  },
};

function getCityCoord(fullName: string) {
  if (CITY_COORDINATES[fullName]) return CITY_COORDINATES[fullName];
  const match = Object.keys(CITY_COORDINATES).find((k) =>
    fullName.toLowerCase().includes(k.split(' ')[0].toLowerCase())
  );
  return match
    ? CITY_COORDINATES[match]
    : { lat: 20.5937, lng: 78.9629, name: fullName.split(' ')[0], code: 'CITY', country: 'India' };
}

// Calculate Haversine distance in Km
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export const FlightRouteMap: React.FC<FlightRouteMapProps> = ({
  sourceCity,
  destCity,
  airline,
  flightId,
  duration,
  price,
}) => {
  const [mapStyle, setMapStyle] = useState<MapStyle>('google-hybrid');
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [leafletLoaded, setLeafletLoaded] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);

  const srcCoord = getCityCoord(sourceCity);
  const dstCoord = getCityCoord(destCity);
  const distanceKm = calculateDistanceKm(srcCoord.lat, srcCoord.lng, dstCoord.lat, dstCoord.lng);

  // Dynamically Load Leaflet JS & CSS if not present
  useEffect(() => {
    if ((window as any).L) {
      setLeafletLoaded(true);
      return;
    }

    const cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(cssLink);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => setLeafletLoaded(true);
    document.head.appendChild(script);
  }, []);

  // Initialize and update Leaflet Map with Google Maps Tiles
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current || !(window as any).L) return;

    const L = (window as any).L;

    if (!leafletMapRef.current) {
      // Calculate center lat & lng
      const centerLat = (srcCoord.lat + dstCoord.lat) / 2;
      const centerLng = (srcCoord.lng + dstCoord.lng) / 2;

      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLng],
        zoom: 4,
        zoomControl: false,
        attributionControl: false,
      });

      leafletMapRef.current = map;
    }

    const map = leafletMapRef.current;

    // Update Tile Layer to Google Maps
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const currentLayerInfo = GOOGLE_TILE_LAYERS[mapStyle];
    const newTileLayer = L.tileLayer(currentLayerInfo.url, {
      maxZoom: 19,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
    }).addTo(map);

    tileLayerRef.current = newTileLayer;

    // Clear existing markers/polylines
    map.eachLayer((layer: any) => {
      if (layer !== newTileLayer) {
        map.removeLayer(layer);
      }
    });

    // Custom Icon Generator for Google Maps Pins
    const createCustomIcon = (label: string, code: string, isDest: boolean) =>
      L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
            <div style="background-color: ${isDest ? '#f59e0b' : '#3b82f6'}; color: white; border-radius: 9999px; padding: 4px 8px; font-size: 11px; font-weight: bold; font-family: monospace; border: 2px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4); white-space: nowrap;">
              ${code} (${label})
            </div>
            <div style="width: 12px; height: 12px; background-color: ${isDest ? '#ec4899' : '#3b82f6'}; border-radius: 9999px; margin-top: 2px; border: 2px solid white; box-shadow: 0 0 10px ${isDest ? '#ec4899' : '#3b82f6'};"></div>
          </div>
        `,
        iconSize: [80, 40],
        iconAnchor: [40, 36],
      });

    // Add Source Marker
    const srcMarker = L.marker([srcCoord.lat, srcCoord.lng], {
      icon: createCustomIcon(srcCoord.name, srcCoord.code, false),
    }).addTo(map);
    srcMarker.bindPopup(`<b>${srcCoord.name} (${srcCoord.code})</b><br/>Origin Airport`);

    // Add Destination Marker
    const dstMarker = L.marker([dstCoord.lat, dstCoord.lng], {
      icon: createCustomIcon(dstCoord.name, dstCoord.code, true),
    }).addTo(map);
    dstMarker.bindPopup(`<b>${dstCoord.name} (${dstCoord.code})</b><br/>Destination Airport`);

    // Create Curved Flight Route Polyline
    const midLat = (srcCoord.lat + dstCoord.lat) / 2 + Math.abs(srcCoord.lng - dstCoord.lng) * 0.15;
    const midLng = (srcCoord.lng + dstCoord.lng) / 2;

    const routePolyline = L.polyline(
      [
        [srcCoord.lat, srcCoord.lng],
        [midLat, midLng],
        [dstCoord.lat, dstCoord.lng],
      ],
      {
        color: '#10b981',
        weight: 4,
        dashArray: '8, 6',
        lineCap: 'round',
      }
    ).addTo(map);

    // Fit Map Bounds to view both airports
    const bounds = L.latLngBounds([
      [srcCoord.lat, srcCoord.lng],
      [dstCoord.lat, dstCoord.lng],
    ]);
    map.fitBounds(bounds, { padding: [50, 50] });

    setTimeout(() => map.invalidateSize(), 300);
  }, [leafletLoaded, mapStyle, sourceCity, destCity]);

  // Center Map Function
  const handleRecenter = () => {
    if (leafletMapRef.current && (window as any).L) {
      const L = (window as any).L;
      const bounds = L.latLngBounds([
        [srcCoord.lat, srcCoord.lng],
        [dstCoord.lat, dstCoord.lng],
      ]);
      leafletMapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  };

  // Zoom In / Out Handlers
  const handleZoomIn = () => leafletMapRef.current?.zoomIn();
  const handleZoomOut = () => leafletMapRef.current?.zoomOut();

  // Search location handler
  const handleSearchLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !leafletMapRef.current) return;
    const found = Object.values(CITY_COORDINATES).find(
      (c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.country.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (found) {
      leafletMapRef.current.setView([found.lat, found.lng], 8);
    }
  };

  return (
    <div
      className={`relative w-full overflow-hidden select-none transition-all duration-300 font-sans ${
        isFullScreen
          ? 'fixed inset-0 z-[200] bg-slate-950 h-screen w-screen rounded-none'
          : 'bg-slate-950 p-3 rounded-2xl border border-slate-800 shadow-2xl space-y-2'
      }`}
    >
      {/* GOOGLE MAPS FLOATING TOP SEARCH BAR */}
      <div className="absolute top-4 left-4 z-30 flex items-center space-x-2">
        <form
          onSubmit={handleSearchLocation}
          className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-full px-4 py-2 text-slate-800 dark:text-slate-100 space-x-3 transition-all hover:shadow-2xl"
        >
          <Globe className="w-5 h-5 text-blue-500 animate-spin-slow shrink-0" />
          <input
            type="text"
            placeholder="Search Google Maps location or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-xs font-medium focus:outline-none w-48 sm:w-64 text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
          />
          <button type="submit" className="text-slate-400 hover:text-blue-600 border-l border-slate-200 dark:border-slate-800 pl-3">
            <Search className="w-4 h-4" />
          </button>
        </form>

        {airline && (
          <div className="hidden md:flex items-center bg-slate-900/90 backdrop-blur-md border border-slate-800 text-xs text-white px-3.5 py-2 rounded-full shadow-lg space-x-2">
            <Plane className="w-4 h-4 text-emerald-400 transform -rotate-12" />
            <span className="font-bold text-slate-100">{airline}</span>
            <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              {flightId || 'LIVE'}
            </span>
          </div>
        )}
      </div>

      {/* GOOGLE MAPS LEFT SIDEBAR CONTROLS */}
      <div className="absolute top-20 left-4 z-30 flex flex-col space-y-2 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-2 shadow-xl">
        <button
          onClick={() => setMapStyle('google-hybrid')}
          title="Google Hybrid Satellite View"
          className={`p-2.5 rounded-xl transition-all ${
            mapStyle === 'google-hybrid'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
        </button>

        <button
          onClick={() => setMapStyle('google-roadmap')}
          title="Google Roadmap Vector View"
          className={`p-2.5 rounded-xl transition-all ${
            mapStyle === 'google-roadmap'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
          }`}
        >
          <Globe className="w-4 h-4" />
        </button>

        <button
          onClick={() => setMapStyle('google-terrain')}
          title="Google Terrain View"
          className={`p-2.5 rounded-xl transition-all ${
            mapStyle === 'google-terrain'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-500/30'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
          }`}
        >
          <Radio className="w-4 h-4" />
        </button>

        <div className="w-full h-px bg-slate-800 my-1" />

        <button
          onClick={handleRecenter}
          title="Recenter Flight Route"
          className="p-2.5 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-xl transition-all"
        >
          <Crosshair className="w-4 h-4" />
        </button>
      </div>

      {/* REAL GOOGLE MAPS LEAFLET CONTAINER / IFRAME FALLBACK */}
      <div
        className={`relative w-full ${
          isFullScreen ? 'h-full' : 'h-[380px] sm:h-[460px]'
        } rounded-2xl overflow-hidden bg-slate-900 border border-slate-800`}
      >
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {/* Fallback Google Maps Iframe if Leaflet CDN is loading */}
        {!leafletLoaded && (
          <iframe
            title="Google Maps Aerial Live View"
            className="w-full h-full border-0"
            src={`https://maps.google.com/maps?q=${srcCoord.lat},${srcCoord.lng}&z=4&output=embed`}
            allowFullScreen
            loading="lazy"
          />
        )}

        {/* BOTTOM-LEFT LAYERS BADGE */}
        <div className="absolute bottom-4 left-4 z-30 flex items-center space-x-3">
          <button
            onClick={() =>
              setMapStyle((prev) =>
                prev === 'google-hybrid'
                  ? 'google-roadmap'
                  : prev === 'google-roadmap'
                  ? 'google-satellite'
                  : prev === 'google-satellite'
                  ? 'google-terrain'
                  : 'google-hybrid'
              )
            }
            className="flex items-center space-x-2 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 p-2 pr-3.5 rounded-xl shadow-xl hover:border-blue-500 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-600 bg-emerald-900/60 flex items-center justify-center text-white">
              <Layers className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-white uppercase block leading-none">Map View</span>
              <span className="text-[9px] text-blue-400 font-mono capitalize">{mapStyle.replace('google-', '')}</span>
            </div>
          </button>

          <div className="hidden sm:flex items-center space-x-2 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800 text-xs text-slate-200 shadow-xl">
            <span className="text-slate-400 text-[11px] font-mono">Distance:</span>
            <strong className="text-emerald-400 font-mono">{distanceKm} km</strong>
          </div>
        </div>

        {/* BOTTOM-RIGHT GOOGLE MAPS CONTROLS (+ / - / FULLSCREEN) */}
        <div className="absolute bottom-4 right-4 z-30 flex flex-col space-y-1.5">
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-1 shadow-xl flex flex-col">
            <button
              onClick={handleZoomIn}
              title="Zoom In (+)"
              className="p-2 text-slate-200 hover:text-blue-400 hover:bg-slate-800 rounded-xl transition-all"
            >
              <Plus className="w-4 h-4" />
            </button>
            <div className="w-full h-px bg-slate-800" />
            <button
              onClick={handleZoomOut}
              title="Zoom Out (-)"
              className="p-2 text-slate-200 hover:text-blue-400 hover:bg-slate-800 rounded-xl transition-all"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            title={isFullScreen ? 'Exit Full Screen' : 'Full Screen Map'}
            className="p-2 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl text-slate-200 hover:text-blue-400 shadow-xl transition-all flex items-center justify-center"
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>

        {/* GOOGLE MAPS BOTTOM WATERMARK */}
        <div className="absolute bottom-1.5 left-1/2 transform -translate-x-1/2 z-20 flex items-center space-x-3 text-[10px] text-slate-400 font-sans pointer-events-none bg-slate-950/70 px-3 py-0.5 rounded-full backdrop-blur-sm">
          <span className="font-extrabold text-xs text-white tracking-tight">Google Maps</span>
          <span>•</span>
          <span>Map data ©2026 Google</span>
        </div>
      </div>
    </div>
  );
};
