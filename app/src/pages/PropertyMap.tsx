import { useState, useCallback, useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import L from 'leaflet';
import type { LatLngExpression } from 'leaflet';
import {
  Search,
  X,
  SlidersHorizontal,
  ChevronLeft,
  MapPin,
  Flame,
  Route,
  Satellite,
  Crosshair,
  Layers,
  CloudLightning,
  Wind,
  CloudRain,
  Calendar,
  Wrench,
  DollarSign,
  FileText,
  UserPlus,
  Phone,
  Download,
  BarChart3,
  Home,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { properties, DPS_TIERS, getTierColor } from '@/data/propertyData';
import type { Property } from '@/data/propertyData';

import 'leaflet/dist/leaflet.css';

/* ------------------------------------------------------------------ */
/*  DPS helpers                                                         */
/* ------------------------------------------------------------------ */

type TierName = 'Critical' | 'High' | 'Moderate' | 'Low' | 'Minimal';

function getTierByDps(dps: number): TierName {
  if (dps >= 90) return 'Critical';
  if (dps >= 75) return 'High';
  if (dps >= 55) return 'Moderate';
  if (dps >= 30) return 'Low';
  return 'Minimal';
}

/* ------------------------------------------------------------------ */
/*  Custom SVG marker icon                                              */
/* ------------------------------------------------------------------ */

function createCustomIcon(dps: number, isSelected = false) {
  const tier = getTierByDps(dps);
  const color = getTierColor(tier);
  const size = isSelected ? 36 : 28;
  const innerSize = isSelected ? 14 : 10;
  const fontSize = isSelected ? 11 : 9;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size + 8}" viewBox="0 0 ${size} ${size + 8}">
      <defs>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.4"/>
        </filter>
      </defs>
      <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 1}" fill="${color}" stroke="rgba(255,255,255,0.85)" stroke-width="2" filter="url(#shadow)"/>
      ${isSelected ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 + 4}" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.4"><animate attributeName="r" values="${size / 2 + 2};${size / 2 + 8};${size / 2 + 2}" dur="1.5s" repeatCount="indefinite"/></circle>` : ''}
      <circle cx="${size / 2}" cy="${size / 2}" r="${innerSize / 2}" fill="white"/>
      <text x="${size / 2}" y="${size / 2 + 1}" text-anchor="middle" dominant-baseline="central" fill="${color}" font-family="JetBrains Mono, monospace" font-size="${fontSize}" font-weight="700">${dps}</text>
    </svg>
  `;

  return L.divIcon({
    className: 'custom-marker-icon',
    html: svg,
    iconSize: [size, size + 8],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
  });
}

/* ------------------------------------------------------------------ */
/*  Animated counter                                                    */
/* ------------------------------------------------------------------ */

function AnimatedCounter({ target, duration = 800 }: { target: number; duration?: number }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let raf: number;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return <span className="data-numeral">{value}</span>;
}

/* ------------------------------------------------------------------ */
/*  Heat map overlay component                                          */
/* ------------------------------------------------------------------ */

function HeatMapOverlay({ visible }: { visible: boolean }) {
  const map = useMap();

  if (!visible) return null;

  return (
    <>
      {properties.map((p) => (
        <Circle
          key={`heat-${p.id}`}
          center={[p.lat, p.lng]}
          radius={180 + p.dps * 4}
          pathOptions={{
            fillColor: getTierColor(p.tier),
            fillOpacity: 0.12 + p.dps * 0.001,
            stroke: false,
          }}
          eventHandlers={{
            click: () => {
              map.fireEvent('click');
            },
          }}
        />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Storm path overlay                                                  */
/* ------------------------------------------------------------------ */

function StormPathOverlay({ active }: { active: boolean }) {
  const map = useMap();

  useEffect(() => {
    if (!active) return;

    const pathCoords: LatLngExpression[] = [
      [32.65, -97.35],
      [32.72, -97.18],
      [32.78, -96.95],
      [32.79, -96.82],
      [32.83, -96.77],
      [32.92, -96.72],
    ];

    const polyline = L.polyline(pathCoords, {
      color: '#F59E0B',
      weight: 3,
      dashArray: '10 8',
      opacity: 0.85,
      lineCap: 'round',
    }).addTo(map);

    const startIcon = L.divIcon({
      className: 'storm-start-icon',
      html: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#F59E0B" opacity="0.2"/><circle cx="12" cy="12" r="5" fill="#F59E0B"/></svg>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    L.marker(pathCoords[0] as LatLngExpression, { icon: startIcon }).addTo(map);

    return () => {
      map.removeLayer(polyline);
    };
  }, [active, map]);

  return null;
}

/* ------------------------------------------------------------------ */
/*  Map click handler — closes drawer on bg click                       */
/* ------------------------------------------------------------------ */

function MapClickHandler({ onMapClick }: { onMapClick: () => void }) {
  const map = useMap();

  useEffect(() => {
    const handler = () => onMapClick();
    map.on('click', handler);
    return () => { map.off('click', handler); };
  }, [map, onMapClick]);

  return null;
}

/* ------------------------------------------------------------------ */
/*  Damage progress bar                                                 */
/* ------------------------------------------------------------------ */

function DamageBar({ label, value, color, delay = 0 }: { label: string; value: number; color: string; delay?: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#94A3B8]">{label}</span>
        <span className="text-xs font-mono font-semibold text-[#F1F5F9]">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-[#1A2235] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6, delay: delay / 1000, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          className="h-full rounded-full"
          style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}40` }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Property Detail Drawer                                              */
/* ------------------------------------------------------------------ */

function PropertyDetailDrawer({
  property,
  onClose,
}: {
  property: Property | null;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <AnimatePresence>
      {property && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100]"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
            className="fixed right-0 top-16 bottom-0 z-[110] w-[420px] border-l border-[rgba(148,163,184,0.12)] flex flex-col"
            style={{
              background: 'rgba(10, 15, 28, 0.92)',
              backdropFilter: 'blur(24px)',
            }}
          >
            <ScrollArea className="flex-1">
              <div className="p-6 space-y-6">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1 min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                      Property #{property.id}
                    </p>
                    <h2 className="text-xl font-semibold text-[#F1F5F9] leading-tight">
                      {property.address}
                    </h2>
                    <p className="text-sm text-[#94A3B8]">
                      {property.city}, {property.state} {property.zip}
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-lg hover:bg-[#1E293B] transition-colors ml-2 flex-shrink-0"
                  >
                    <X size={18} className="text-[#94A3B8]" />
                  </button>
                </div>

                {/* DPS Score */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  className="flex flex-col items-center py-4 rounded-xl border border-[rgba(148,163,184,0.12)]"
                  style={{ background: 'rgba(17, 24, 39, 0.5)' }}
                >
                  <div className="relative flex items-center justify-center">
                    <svg width="88" height="88" viewBox="0 0 88 88">
                      <circle cx="44" cy="44" r="38" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="6" />
                      <motion.circle
                        cx="44"
                        cy="44"
                        r="38"
                        fill="none"
                        stroke={getTierColor(property.tier)}
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={`${(property.dps / 100) * 238.76} 238.76`}
                        strokeDashoffset="59.69"
                        transform="rotate(-90 44 44)"
                        initial={{ strokeDasharray: '0 238.76' }}
                        animate={{ strokeDasharray: `${(property.dps / 100) * 238.76} 238.76` }}
                        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-4xl font-mono font-bold" style={{ color: getTierColor(property.tier) }}>
                        <AnimatedCounter target={property.dps} />
                      </span>
                    </div>
                  </div>
                  <Badge
                    className="mt-3 text-xs font-semibold font-mono px-3 py-1 rounded-full border-0"
                    style={{
                      backgroundColor: `${getTierColor(property.tier)}20`,
                      color: getTierColor(property.tier),
                      boxShadow: `0 0 12px ${getTierColor(property.tier)}40`,
                    }}
                  >
                    {property.tier.toUpperCase()}
                  </Badge>
                  <p className="mt-2 text-xs text-[#3B82F6]">
                    AI Confidence: {property.confidence}%
                  </p>
                </motion.div>

                {/* Quick Stats */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  className="grid grid-cols-2 gap-3"
                >
                  {[
                    { label: 'Roof Age', value: `${property.roofAge} years`, icon: Calendar },
                    { label: 'Material', value: property.material, icon: Wrench },
                    { label: 'Est. Value', value: `$${property.estValue.toLocaleString()}`, icon: DollarSign },
                    { label: 'Prior Claims', value: String(property.priorClaims), icon: FileText },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-3 rounded-lg border border-[rgba(148,163,184,0.08)]"
                      style={{ background: 'rgba(17, 24, 39, 0.4)' }}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <stat.icon size={12} className="text-[#64748B]" />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">
                          {stat.label}
                        </span>
                      </div>
                      <p className="text-sm font-mono font-semibold text-[#F1F5F9]">{stat.value}</p>
                    </div>
                  ))}
                </motion.div>

                {/* Damage Analysis */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <BarChart3 size={16} className="text-[#3B82F6]" />
                    <h3 className="text-sm font-semibold text-[#F1F5F9]">Damage Analysis</h3>
                  </div>
                  <div className="space-y-3">
                    <DamageBar label="Hail Damage" value={property.damageAnalysis.hailDamage} color="#E94560" delay={350} />
                    <DamageBar label="Wind Damage" value={property.damageAnalysis.windDamage} color="#F59E0B" delay={500} />
                    <DamageBar label="Age / Degradation" value={property.damageAnalysis.ageDegradation} color="#3B82F6" delay={650} />
                  </div>
                </motion.div>

                {/* Storm Events */}
                {property.stormEvents.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                    className="space-y-3"
                  >
                    <h3 className="text-sm font-semibold text-[#F1F5F9]">Related Storm Events</h3>
                    {property.stormEvents.map((event, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-xl border border-[rgba(37,99,235,0.2)]"
                        style={{ background: 'rgba(37, 99, 235, 0.08)' }}
                      >
                        <div className="flex items-center gap-2.5">
                          <CloudLightning size={18} className="text-[#F59E0B] flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#F1F5F9]">{event.name}</p>
                            <p className="text-xs text-[#64748B] mt-0.5">{event.date}</p>
                            {event.hailSize && (
                              <p className="text-xs text-[#94A3B8] mt-1">Hail size: {event.hailSize}</p>
                            )}
                            {event.windSpeed && (
                              <p className="text-xs text-[#94A3B8] mt-1">Wind speed: {event.windSpeed}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {/* Property View Placeholder */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  className="space-y-3"
                >
                  <h3 className="text-sm font-semibold text-[#F1F5F9]">Property View</h3>
                  <div
                    className="aspect-video rounded-xl border border-[rgba(148,163,184,0.08)] flex items-center justify-center"
                    style={{ background: '#1A2235' }}
                  >
                    <div className="text-center">
                      <Home size={32} className="text-[#64748B] mx-auto mb-2" />
                      <p className="text-xs text-[#64748B]">Satellite imagery with AI damage overlay</p>
                    </div>
                  </div>
                </motion.div>

                {/* Roof Details */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  className="space-y-3"
                >
                  <h3 className="text-sm font-semibold text-[#F1F5F9]">Roof Details</h3>
                  <div className="p-4 rounded-lg border border-[rgba(148,163,184,0.08)]" style={{ background: 'rgba(17, 24, 39, 0.4)' }}>
                    <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">Pitch</p>
                        <p className="text-sm font-mono text-[#F1F5F9] mt-0.5">{property.pitch}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">Last Inspection</p>
                        <p className="text-sm font-mono text-[#F1F5F9] mt-0.5">{property.lastInspection}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">Condition</p>
                        <p className="text-sm text-[#F1F5F9] mt-0.5">{property.roofAge > 15 ? 'Aging' : property.roofAge > 10 ? 'Fair' : 'Good'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#64748B]">Weather Exposure</p>
                        <p className="text-sm text-[#F1F5F9] mt-0.5">High</p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  className="space-y-2.5 pt-2"
                >
                  <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90" style={{ background: '#2563EB', boxShadow: '0 0 16px rgba(37,99,235,0.3)' }}>
                    <UserPlus size={16} />
                    Add to Lead Manager
                  </button>
                  <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90" style={{ background: '#E94560', boxShadow: '0 0 16px rgba(233,69,96,0.3)' }}>
                    <Phone size={16} />
                    Contact Homeowner
                  </button>
                  <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-[#F1F5F9] border border-[rgba(148,163,184,0.2)] hover:bg-[#1E293B] transition-all">
                    <Calendar size={16} />
                    Schedule Inspection
                  </button>
                  <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#1E293B] transition-all">
                    <Download size={16} />
                    Export Property Report
                  </button>
                </motion.div>
              </div>
            </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Main PropertyMap Component                                          */
/* ------------------------------------------------------------------ */

export default function PropertyMap() {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  /* Filter states */
  const [tierFilters, setTierFilters] = useState<Record<string, boolean>>({
    Critical: true,
    High: true,
    Moderate: true,
    Low: true,
    Minimal: true,
  });

  const [layerToggles, setLayerToggles] = useState({
    markers: true,
    heatmap: true,
    stormPath: true,
    satellite: false,
  });

  const [stormEvents, setStormEvents] = useState({
    'Dallas Metro Hail (Jun 8)': true,
    'Collin County Wind (Jun 8)': true,
    'Tarrant County Hail (Jun 5)': false,
  });

  const [filterCollapsed, setFilterCollapsed] = useState(false);

  /* Derived */
  const filteredProperties = useMemo(
    () => properties.filter((p) => tierFilters[p.tier]),
    [tierFilters]
  );

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return properties.filter(
      (p) =>
        p.address.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.zip.includes(q) ||
        p.id.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const tierCounts = useMemo(() => {
    const counts: Record<string, number> = { Critical: 0, High: 0, Moderate: 0, Low: 0, Minimal: 0 };
    properties.forEach((p) => { counts[p.tier] = (counts[p.tier] || 0) + 1; });
    return counts;
  }, []);

  /* Handlers */
  const handleMarkerClick = useCallback((property: Property) => {
    setSelectedProperty(property);
  }, []);

  const handleMapClick = useCallback(() => {
    setSelectedProperty(null);
  }, []);

  const handleSuggestionClick = useCallback((property: Property) => {
    setSelectedProperty(property);
    setSearchQuery(property.address);
    setShowSuggestions(false);
  }, []);

  const toggleTier = useCallback((tier: string) => {
    setTierFilters((prev) => ({ ...prev, [tier]: !prev[tier] }));
  }, []);

  const toggleLayer = useCallback((layer: keyof typeof layerToggles) => {
    setLayerToggles((prev) => ({ ...prev, [layer]: !prev[layer] }));
  }, []);

  const toggleStormEvent = useCallback((event: keyof typeof stormEvents) => {
    setStormEvents((prev) => ({ ...prev, [event]: !prev[event] }));
  }, []);

  /* Keyboard shortcuts */
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'f' || e.key === 'F') {
        const input = document.getElementById('map-search-input');
        if (input) input.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  /* Map center (Dallas) */
  const mapCenter: LatLngExpression = [32.7767, -96.797];

  return (
    <div className="-m-6 lg:-m-8 relative" style={{ height: 'calc(100dvh - 64px)', width: 'calc(100% + 48px)' }}>
      {/* Leaflet Map */}
      <MapContainer
        center={mapCenter}
        zoom={10}
        zoomControl={false}
        style={{ height: '100%', width: '100%', zIndex: 10, background: '#0A0F1C' }}
        className="property-map-container"
      >
        <TileLayer
          attribution=''
          url={layerToggles.satellite
            ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
            : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
          }
          subdomains={layerToggles.satellite ? [] : ['a', 'b', 'c', 'd']}
        />

        {/* Heat Map Overlay */}
        <HeatMapOverlay visible={layerToggles.heatmap} />

        {/* Storm Path Overlay */}
        <StormPathOverlay active={layerToggles.stormPath} />

        {/* Map click handler */}
        <MapClickHandler onMapClick={handleMapClick} />

        {/* Property Markers */}
        {layerToggles.markers &&
          filteredProperties.map((property) => (
            <Marker
              key={property.id}
              position={[property.lat, property.lng]}
              icon={createCustomIcon(property.dps, selectedProperty?.id === property.id)}
              eventHandlers={{
                click: (e: L.LeafletMouseEvent) => {
                  e.originalEvent.stopPropagation();
                  handleMarkerClick(property);
                },
              }}
            >
              <Popup
                className="property-popup"
                closeButton={false}
                offset={[0, -8]}
              >
                <div className="p-3 min-w-[220px]" style={{ background: 'transparent' }}>
                  <p className="text-sm font-semibold text-[#F1F5F9] mb-1.5">{property.address}</p>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge
                      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border-0"
                      style={{
                        backgroundColor: `${getTierColor(property.tier)}20`,
                        color: getTierColor(property.tier),
                      }}
                    >
                      DPS {property.dps}
                    </Badge>
                    <span className="text-xs text-[#94A3B8]">{property.tier}</span>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    {property.roofAge} yrs &middot; {property.material}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>

      {/* ===================== FLOATING UI PANELS ===================== */}

      {/* Search Bar (top-left) */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="absolute top-5 left-5 z-20 w-[360px]"
      >
        <div
          className={cn(
            'flex items-center gap-2.5 px-4 py-3 rounded-[10px] border transition-all duration-200',
            showSuggestions || searchQuery
              ? 'border-[rgba(37,99,235,0.4)]'
              : 'border-[rgba(148,163,184,0.12)]'
          )}
          style={{ background: 'rgba(10, 15, 28, 0.85)', backdropFilter: 'blur(20px)' }}
        >
          <Search size={16} className="text-[#64748B] flex-shrink-0" />
          <input
            id="map-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Search address, property, or coordinates..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-[#F1F5F9] placeholder:text-[#64748B]"
          />
          {searchQuery && (
            <button
              onClick={() => { setSearchQuery(''); setShowSuggestions(false); }}
              className="p-1 rounded hover:bg-[#1E293B] transition-colors flex-shrink-0"
            >
              <X size={14} className="text-[#64748B]" />
            </button>
          )}
        </div>

        {/* Search Suggestions */}
        <AnimatePresence>
          {showSuggestions && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scaleY: 0.95 }}
              animate={{ opacity: 1, scaleY: 1 }}
              exit={{ opacity: 0, scaleY: 0.95 }}
              transition={{ duration: 0.2 }}
              className="mt-2 rounded-lg border border-[rgba(148,163,184,0.12)] overflow-hidden max-h-[300px] overflow-y-auto"
              style={{ background: 'rgba(10, 15, 28, 0.92)', backdropFilter: 'blur(20px)', transformOrigin: 'top' }}
            >
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleSuggestionClick(s)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#1E293B] transition-colors text-left"
                >
                  <MapPin size={14} className="text-[#64748B] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#F1F5F9] truncate">{s.address}</p>
                    <p className="text-[11px] text-[#64748B]">{s.id} &middot; {s.city}, TX</p>
                  </div>
                  <Badge
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border-0 flex-shrink-0"
                    style={{
                      backgroundColor: `${getTierColor(s.tier)}20`,
                      color: getTierColor(s.tier),
                    }}
                  >
                    {s.dps}
                  </Badge>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Click outside to close suggestions */}
        {showSuggestions && (searchQuery || suggestions.length > 0) && (
          <div
            className="fixed inset-0 z-[-1]"
            onClick={() => setShowSuggestions(false)}
          />
        )}
      </motion.div>

      {/* Filter Panel (left) */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className={cn(
          'absolute top-20 left-5 z-20 transition-all duration-300 overflow-hidden rounded-xl border border-[rgba(148,163,184,0.12)]',
          filterCollapsed ? 'w-[48px]' : 'w-[260px]'
        )}
        style={{ background: 'rgba(10, 15, 28, 0.85)', backdropFilter: 'blur(20px)' }}
      >
        {/* Panel Header */}
        <div className="flex items-center gap-2 px-3 py-3 border-b border-[rgba(148,163,184,0.08)]">
          {!filterCollapsed && (
            <>
              <SlidersHorizontal size={18} className="text-[#3B82F6] flex-shrink-0" />
              <span className="text-sm font-semibold text-[#F1F5F9] flex-1">Map Filters</span>
            </>
          )}
          <button
            onClick={() => setFilterCollapsed(!filterCollapsed)}
            className="p-1.5 rounded-lg hover:bg-[#1E293B] transition-colors flex-shrink-0"
          >
            <motion.div animate={{ rotate: filterCollapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
              <ChevronLeft size={16} className="text-[#64748B]" />
            </motion.div>
          </button>
        </div>

        {/* Panel Content */}
        <AnimatePresence>
          {!filterCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="p-4 space-y-5"
            >
              {/* DPS Tier Toggles */}
              <div className="space-y-2.5">
                <p className="overline">DPS Tiers</p>
                {DPS_TIERS.map((tier) => (
                  <div key={tier.name} className="flex items-center gap-3">
                    <Switch
                      checked={tierFilters[tier.name]}
                      onCheckedChange={() => toggleTier(tier.name)}
                      className="data-[state=checked]:bg-[#2563EB]"
                    />
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: tier.color }}
                    />
                    <span className="text-xs text-[#F1F5F9] flex-1">{tier.name}</span>
                    <span className="text-[11px] text-[#64748B] tabular-nums">{tierCounts[tier.name]}</span>
                  </div>
                ))}
              </div>

              {/* Storm Event Toggles */}
              <div className="space-y-2.5">
                <p className="overline">Storm Events</p>
                {Object.entries(stormEvents).map(([name, checked]) => (
                  <div key={name} className="flex items-center gap-3">
                    <Switch
                      checked={checked}
                      onCheckedChange={() => toggleStormEvent(name as keyof typeof stormEvents)}
                      className="data-[state=checked]:bg-[#F59E0B]"
                    />
                    {name.includes('Hail') ? (
                      <CloudLightning size={14} className={checked ? 'text-[#F59E0B]' : 'text-[#64748B]'} />
                    ) : name.includes('Wind') ? (
                      <Wind size={14} className={checked ? 'text-[#3B82F6]' : 'text-[#64748B]'} />
                    ) : (
                      <CloudRain size={14} className="text-[#64748B]" />
                    )}
                    <span className={cn('text-xs flex-1', checked ? 'text-[#F1F5F9]' : 'text-[#64748B]')}>{name}</span>
                  </div>
                ))}
              </div>

              {/* Map Layer Toggles */}
              <div className="space-y-2.5">
                <p className="overline">Layers</p>
                {[
                  { key: 'markers' as const, label: 'Property Markers', icon: MapPin },
                  { key: 'heatmap' as const, label: 'DPS Heat Map', icon: Flame },
                  { key: 'stormPath' as const, label: 'Storm Path', icon: Route },
                  { key: 'satellite' as const, label: 'Satellite View', icon: Satellite },
                ].map(({ key, label, icon: Icon }) => (
                  <div key={key} className="flex items-center gap-3">
                    <Switch
                      checked={layerToggles[key]}
                      onCheckedChange={() => toggleLayer(key)}
                      className="data-[state=checked]:bg-[#2563EB]"
                    />
                    <Icon
                      size={14}
                      className={layerToggles[key] ? 'text-[#E94560]' : 'text-[#64748B]'}
                    />
                    <span className={cn('text-xs flex-1', layerToggles[key] ? 'text-[#F1F5F9]' : 'text-[#64748B]')}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* DPS Legend Bar (bottom center) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-5 px-6 py-3 rounded-[10px] border border-[rgba(148,163,184,0.12)]"
        style={{ background: 'rgba(10, 15, 28, 0.85)', backdropFilter: 'blur(20px)' }}
      >
        {DPS_TIERS.map((tier, index) => (
          <div key={tier.name} className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <MapPin size={14} style={{ color: tier.color }} />
              <div className="flex flex-col items-start">
                <span className="text-[11px] font-medium text-[#F1F5F9]">{tier.name}</span>
                <span className="text-[10px] text-[#64748B]">{tier.min}-{tier.max}</span>
              </div>
            </div>
            {index < DPS_TIERS.length - 1 && (
              <div className="w-px h-4 bg-[rgba(148,163,184,0.1)]" />
            )}
          </div>
        ))}
      </motion.div>

      {/* Layer Toggle Buttons (right) */}
      <motion.div
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.3, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="absolute top-5 right-5 z-20 flex flex-col rounded-[10px] border border-[rgba(148,163,184,0.12)] overflow-hidden"
        style={{ background: 'rgba(10, 15, 28, 0.85)', backdropFilter: 'blur(20px)' }}
      >
        {[
          { key: 'markers' as const, icon: Layers, label: 'Toggle Markers' },
          { key: 'heatmap' as const, icon: Flame, label: 'Toggle Heat Map' },
          { key: 'stormPath' as const, icon: Route, label: 'Toggle Storm Path' },
          { key: 'satellite' as const, icon: Satellite, label: 'Toggle Satellite' },
        ].map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => toggleLayer(key)}
            title={label}
            className={cn(
              'w-10 h-10 flex items-center justify-center transition-all duration-200 hover:bg-[#1E293B]',
              layerToggles[key]
                ? 'text-[#3B82F6]'
                : 'text-[#64748B]'
            )}
          >
            <Icon size={18} />
          </button>
        ))}
        <div className="w-full h-px bg-[rgba(148,163,184,0.08)]" />
        <button
          title="Center Map"
          onClick={() => { /* Map will recenter via effect if needed */ }}
          className="w-10 h-10 flex items-center justify-center text-[#64748B] hover:text-[#F1F5F9] hover:bg-[#1E293B] transition-all duration-200"
        >
          <Crosshair size={18} />
        </button>
      </motion.div>

      {/* Property Detail Drawer */}
      <PropertyDetailDrawer property={selectedProperty} onClose={() => setSelectedProperty(null)} />
    </div>
  );
}
