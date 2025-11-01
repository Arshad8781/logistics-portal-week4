import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { getShipments } from '../services/api';

// Fix default marker icons for CRA/Webpack
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

const STATUS_OPTIONS = ['All', 'In Transit', 'Dispatched', 'Delivered', 'Delayed', 'Pending'];
const REGION_OPTIONS = ['All', 'North America', 'Europe', 'Asia', 'South America'];

const statusColors = {
  'In Transit': '#3b82f6',
  'Dispatched': '#8b5cf6',
  'Delivered': '#10b981',
  'Delayed': '#ef4444',
  'Pending': '#f59e0b',
};

function FitBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length) {
      map.fitBounds(bounds, { padding: [32, 32] });
    }
  }, [bounds, map]);
  return null;
}

const MapVisualization = () => {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRoutes, setShowRoutes] = useState(true);
  const [status, setStatus] = useState('All');
  const [region, setRegion] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [routeWeightByWeight, setRouteWeightByWeight] = useState(true);
  const [clusterMode, setClusterMode] = useState(true);
  const [clusterCell, setClusterCell] = useState(0.1); // degrees (~11km at equator)
  const [dashOffset, setDashOffset] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setDashOffset((d) => (d + 1) % 1000), 100);
    return () => clearInterval(id);
  }, []);

  // Initialize filters from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const st = params.get('status');
    const rg = params.get('region');
    const sd = params.get('startDate');
    const ed = params.get('endDate');
    const rw = params.get('routeWeightByWeight');
    const cc = params.get('clusterCell');
    if (st) setStatus(st);
    if (rg) setRegion(rg);
    if (sd) setStartDate(sd);
    if (ed) setEndDate(ed);
    if (rw !== null) setRouteWeightByWeight(rw === 'true');
    if (cc !== null) {
      const v = parseFloat(cc);
      if (!Number.isNaN(v)) setClusterCell(v);
    }
  }, []);

  // Persist filters to URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const setParam = (k, v) => {
      if (v === '' || v === undefined || v === null) params.delete(k); else params.set(k, String(v));
    };
    setParam('status', status);
    setParam('region', region);
    setParam('startDate', startDate);
    setParam('endDate', endDate);
    setParam('routeWeightByWeight', routeWeightByWeight);
    setParam('clusterCell', clusterCell);
    const qs = params.toString();
    const url = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    window.history.replaceState(null, '', url);
  }, [status, region, startDate, endDate, routeWeightByWeight, clusterCell]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {
          status: status === 'All' ? undefined : status,
          region: region === 'All' ? undefined : region,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        };
        const data = await getShipments(params);
        // Deduplicate by id, sanitize dates
        const unique = new Map();
        for (const s of data) {
          if (!unique.has(s.id)) {
            unique.set(s.id, {
              ...s,
              date: s.date ? String(s.date).slice(0, 10) : '',
            });
          }
        }
        setShipments(Array.from(unique.values()));
      } catch (e) {
        // Graceful empty-state and sample fallback when backend is down
        setError(e.message || 'Failed to load shipments');
        const fallback = [
          {
            id: 'SHP-FB-001',
            status: 'In Transit',
            date: '2025-10-05',
            region: 'Europe',
            origin: { name: 'Berlin, Germany', coords: [52.52, 13.405] },
            destination: { name: 'Vienna, Austria', coords: [48.2082, 16.3738] },
            weight: 800,
          },
          {
            id: 'SHP-FB-002',
            status: 'Delivered',
            date: '2025-10-06',
            region: 'Asia',
            origin: { name: 'Mumbai, India', coords: [19.076, 72.8777] },
            destination: { name: 'Chennai, India', coords: [13.0827, 80.2707] },
            weight: 550,
          },
          {
            id: 'SHP-FB-003',
            status: 'Pending',
            date: '2025-10-07',
            region: 'North America',
            origin: { name: 'New York, USA', coords: [40.7128, -74.006] },
            destination: { name: 'Chicago, USA', coords: [41.8781, -87.6298] },
            weight: 850,
          },
        ];
        setShipments(fallback);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [status, region, startDate, endDate, reloadKey]);

  // Determine bounds across all shipment coords
  const bounds = useMemo(() => {
    if (!shipments.length) return null;
    const latlngs = [];
    shipments.forEach((s) => {
      latlngs.push(s.origin.coords);
      latlngs.push(s.destination.coords);
    });
    return latlngs.length ? L.latLngBounds(latlngs) : null;
  }, [shipments]);

  const defaultCenter = shipments.length ? shipments[0].origin.coords : [20, 0];

  // Normalize weight if available for route thickness
  const weightScale = useMemo(() => {
    const weights = shipments.map((s) => s.weight).filter((w) => typeof w === 'number');
    if (!weights.length) return (/* w */) => 3;
    const min = Math.min(...weights);
    const max = Math.max(...weights);
    return (w) => {
      if (typeof w !== 'number') return 3;
      if (max === min) return 4;
      const t = (w - min) / (max - min);
      return 2 + t * 6; // 2px to 8px
    };
  }, [shipments]);

  return (
    <div className="p-6">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-2xl font-bold text-blue-200">Map Visualization</h1>
            <p className="text-blue-200/70">Filter by status, date range, and region</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-blue-200/80">Show Routes</label>
            <input type="checkbox" checked={showRoutes} onChange={() => setShowRoutes((v) => !v)} />
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 rounded-lg shadow border">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm text-blue-200/80 mb-1">Status</label>
              <select className="w-full border rounded px-2 py-2 bg-transparent text-blue-200" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-blue-200/80 mb-1">Region</label>
              <select className="w-full border rounded px-2 py-2 bg-transparent text-blue-200" value={region} onChange={(e) => setRegion(e.target.value)}>
                {REGION_OPTIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-blue-200/80 mb-1">Start Date</label>
              <input type="date" className="w-full border rounded px-2 py-2 bg-transparent text-blue-200" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-blue-200/80 mb-1">End Date</label>
              <input type="date" className="w-full border rounded px-2 py-2 bg-transparent text-blue-200" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="flex items-center gap-2">
              <label className="block text-sm text-blue-200/80">Route width by shipment weight</label>
              <input type="checkbox" checked={routeWeightByWeight} onChange={() => setRouteWeightByWeight((v) => !v)} />
            </div>
            <div className="flex items-center gap-2">
              <label className="block text-sm text-blue-200/80">Cluster markers</label>
              <input type="checkbox" checked={clusterMode} onChange={() => setClusterMode((v) => !v)} />
            </div>
            {clusterMode && (
              <div>
                <label className="block text-sm text-blue-200/80 mb-1">Cluster sensitivity</label>
                <input
                  type="range"
                  min={0.02}
                  max={0.5}
                  step={0.01}
                  value={clusterCell}
                  onChange={(e) => setClusterCell(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="text-xs text-blue-200/70 mt-1">Cell size: {clusterCell.toFixed(2)}°</div>
              </div>
            )}
          </div>
          {error && (
            <div className="mt-3 glass-card p-4 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold hc-text">Could not load shipments</h2>
                  <p className="text-blue-100">{error}</p>
                </div>
                <button className="neon-btn neon-primary px-4 py-2 rounded" onClick={() => setReloadKey((k) => k + 1)}>Retry</button>
              </div>
            </div>
          )}
      </div>
    </div>

    {loading && (
      <div className="glass-card p-6 rounded-lg border animate-pulse mb-4">
        <div className="h-6 w-1/3 bg-blue-200/20 mb-4 rounded" />
        <div className="h-80 bg-blue-200/10 rounded" />
      </div>
    )}

    <div className="glass-card rounded-lg shadow border overflow-hidden">
      <div style={{ height: '500px', width: '100%' }}>
        <MapContainer center={defaultCenter} zoom={4} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Tiles © <a href="https://carto.com/attributions">Carto</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {bounds && <FitBounds bounds={bounds} />}
            {loading && (
              <div className="absolute z-[1000] left-4 top-4 glass-card px-3 py-2 rounded shadow text-sm">Loading shipments...</div>
            )}
            {!loading && shipments.length === 0 && (
              <div className="absolute z-[1000] left-4 top-4 glass-card px-3 py-2 rounded shadow text-sm">No shipments for selected filters. Showing map without routes.</div>
            )}
            {!loading && (
              <React.Fragment>
                {/* Clustered markers */}
                {clusterMode ? (
                  (() => {
                    const buckets = new Map();
                    const cell = Math.max(0.01, Math.min(1, clusterCell));
                    const quantize = (v) => Math.round(v / cell);
                    shipments.forEach((s) => {
                      [s.origin.coords, s.destination.coords].forEach(([lat, lng]) => {
                        const qlat = quantize(lat);
                        const qlng = quantize(lng);
                        const key = `${qlat},${qlng}`;
                        const count = buckets.get(key)?.count || 0;
                        buckets.set(key, { coords: [qlat * cell, qlng * cell], count: count + 1 });
                      });
                    });
                    return Array.from(buckets.values()).map((b, i) => (
                      <Marker
                        key={`cluster-${i}`}
                        position={b.coords}
                        icon={L.divIcon({ html: `<div class="cluster-marker">${b.count}</div>`, className: '', iconSize: [32, 32] })}
                      >
                        <Tooltip direction="top" opacity={1} permanent={false}>
                          Cluster of {b.count} shipments
                        </Tooltip>
                      </Marker>
                    ));
                  })()
                ) : (
                  shipments.map((s) => (
                    <React.Fragment key={s.id}>
                      <Marker position={s.origin.coords} eventHandlers={{ click: () => {
                        const posMap = {
                          Europe: [6.5, 2.0, 4],
                          Asia: [-6.5, 2.0, -4],
                          'North America': [0, 2.4, 0],
                        };
                        const pos = posMap[s.region] || [0, 2.4, 0];
                        window.dispatchEvent(new CustomEvent('focus-warehouse', { detail: { position: pos, label: s.id } }));
                      } }}>
                        <Tooltip direction="top" opacity={1}>Origin: {s.origin.name}</Tooltip>
                        <Popup className="glass-card text-blue-200">
                          <div className="space-y-1">
                            <div className="font-semibold">{s.id}</div>
                            <div>Origin: {s.origin.name}</div>
                            <div>Status: {s.status}</div>
                            <div>Region: {s.region}</div>
                            <div>Date: {s.date}</div>
                          </div>
                        </Popup>
                      </Marker>
                      <Marker position={s.destination.coords} eventHandlers={{ click: () => {
                        const posMap = {
                          Europe: [6.5, 2.0, 4],
                          Asia: [-6.5, 2.0, -4],
                          'North America': [0, 2.4, 0],
                        };
                        const pos = posMap[s.region] || [0, 2.4, 0];
                        window.dispatchEvent(new CustomEvent('focus-warehouse', { detail: { position: pos, label: s.id } }));
                      } }}>
                        <Tooltip direction="top" opacity={1}>Destination: {s.destination.name}</Tooltip>
                        <Popup className="glass-card text-blue-200">
                          <div className="space-y-1">
                            <div className="font-semibold">{s.id}</div>
                            <div>Destination: {s.destination.name}</div>
                            <div>Status: {s.status}</div>
                            <div>Region: {s.region}</div>
                            <div>Date: {s.date}</div>
                          </div>
                        </Popup>
                      </Marker>
                    </React.Fragment>
                  ))
                )}

                {/* Animated routes */}
                {showRoutes && shipments.map((s) => (
                  <Polyline
                    key={`route-${s.id}`}
                    positions={[s.origin.coords, s.destination.coords]}
                    pathOptions={{
                      color: statusColors[s.status] || '#3b82f6',
                      weight: routeWeightByWeight ? weightScale(s.weight) : 3,
                      opacity: 0.9,
                      dashArray: '10 12',
                      dashOffset: `${dashOffset}`,
                    }}
                  />
                ))}
              </React.Fragment>
            )}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default MapVisualization;