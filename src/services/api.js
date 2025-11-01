const BASE = process.env.REACT_APP_API_BASE_URL || '/api';

function buildQuery(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) {
      value.forEach((v) => q.append(`${key}[]`, v));
    } else {
      q.set(key, value);
    }
  });
  const qs = q.toString();
  return qs ? `?${qs}` : '';
}

export async function getShipments({ status, startDate, endDate, region } = {}) {
  const url = `${BASE}/shipments${buildQuery({ status, startDate, endDate, region })}`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Shipments request failed (${res.status}): ${text}`);
  }
  const data = await res.json();
  // Expected format per item:
  // { id, status, date, region, originName, originLat, originLng, destinationName, destinationLat, destinationLng }
  const mapped = data.map((s) => ({
    id: s.id,
    status: s.status,
    date: s.date,
    region: s.region,
    origin: { name: s.originName, coords: [s.originLat, s.originLng] },
    destination: { name: s.destinationName, coords: [s.destinationLat, s.destinationLng] },
  }));
  // Filter out shipments with invalid coordinates to avoid map errors
  return mapped.filter((s) => {
    const [olat, olng] = s.origin.coords || [];
    const [dlat, dlng] = s.destination.coords || [];
    return Number.isFinite(olat) && Number.isFinite(olng) && Number.isFinite(dlat) && Number.isFinite(dlng);
  });
}

export async function getAnalytics({ startDate, endDate } = {}) {
  const url = `${BASE}/analytics${buildQuery({ startDate, endDate })}`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Analytics request failed (${res.status}): ${text}`);
  }
  // Expected shape:
  // { shipmentsByDay: [{ day, shipments }], statusDistribution: [{ name, value }], throughput: [{ month, inbound, outbound }] }
  return res.json();
}