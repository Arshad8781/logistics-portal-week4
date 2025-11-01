const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- Sample data ---
const shipments = [
  // North America
  {
    id: 'SHP-1001',
    status: 'In Transit',
    region: 'North America',
    origin: { name: 'New York, USA', lat: 40.7128, lng: -74.006 },
    destination: { name: 'Chicago, USA', lat: 41.8781, lng: -87.6298 },
    departedAt: '2025-10-20T09:00:00Z',
    eta: '2025-11-02T18:00:00Z',
    weightKg: 850,
  },
  {
    id: 'SHP-1004',
    status: 'Pending',
    region: 'North America',
    origin: { name: 'Dallas, USA', lat: 32.7767, lng: -96.797 },
    destination: { name: 'Los Angeles, USA', lat: 34.0522, lng: -118.2437 },
    departedAt: '2025-11-03T07:00:00Z',
    eta: '2025-11-06T19:00:00Z',
    weightKg: 950,
  },
  {
    id: 'SHP-1012',
    status: 'Delivered',
    region: 'North America',
    origin: { name: 'Toronto, Canada', lat: 43.6532, lng: -79.3832 },
    destination: { name: 'Montreal, Canada', lat: 45.5017, lng: -73.5673 },
    departedAt: '2025-10-12T12:10:00Z',
    eta: '2025-10-13T16:40:00Z',
    weightKg: 400,
  },
  {
    id: 'SHP-1015',
    status: 'Delayed',
    region: 'North America',
    origin: { name: 'Seattle, USA', lat: 47.6062, lng: -122.3321 },
    destination: { name: 'San Francisco, USA', lat: 37.7749, lng: -122.4194 },
    departedAt: '2025-10-28T08:25:00Z',
    eta: '2025-11-08T05:00:00Z',
    weightKg: 10000, // extreme weight edge case
  },

  // Europe
  {
    id: 'SHP-1002',
    status: 'Delivered',
    region: 'Europe',
    origin: { name: 'Hamburg, Germany', lat: 53.5511, lng: 9.9937 },
    destination: { name: 'Rotterdam, Netherlands', lat: 51.9244, lng: 4.4777 },
    departedAt: '2025-10-15T08:00:00Z',
    eta: '2025-10-17T14:00:00Z',
    weightKg: 1200,
  },
  {
    id: 'SHP-1007',
    status: 'Dispatched',
    region: 'Europe',
    origin: { name: 'Madrid, Spain', lat: 40.4168, lng: -3.7038 },
    destination: { name: 'Paris, France', lat: 48.8566, lng: 2.3522 },
    departedAt: '2025-11-01T09:45:00Z',
    eta: '2025-11-03T11:00:00Z',
    weightKg: 700,
  },
  {
    id: 'SHP-1013',
    status: 'Pending',
    region: 'Europe',
    origin: { name: 'Vienna, Austria', lat: 48.2082, lng: 16.3738 },
    destination: { name: 'Prague, Czechia', lat: 50.0755, lng: 14.4378 },
    departedAt: '2025-11-04T07:30:00Z',
    eta: '2025-11-05T20:00:00Z',
    weightKg: 300,
  },

  // Asia
  {
    id: 'SHP-1003',
    status: 'Delayed',
    region: 'Asia',
    origin: { name: 'Shanghai, China', lat: 31.2304, lng: 121.4737 },
    destination: { name: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503 },
    departedAt: '2025-10-25T10:30:00Z',
    eta: '2025-11-05T20:00:00Z',
    weightKg: 600,
  },
  {
    id: 'SHP-1008',
    status: 'In Transit',
    region: 'Asia',
    origin: { name: 'Mumbai, India', lat: 19.076, lng: 72.8777 },
    destination: { name: 'Chennai, India', lat: 13.0827, lng: 80.2707 },
    departedAt: '2025-11-02T05:20:00Z',
    eta: '2025-11-04T18:30:00Z',
    weightKg: 550,
  },
  {
    id: 'SHP-1016',
    status: 'Dispatched',
    region: 'Asia',
    origin: { name: 'Seoul, South Korea', lat: 37.5665, lng: 126.978 },
    destination: { name: 'Busan, South Korea', lat: 35.1796, lng: 129.0756 },
    departedAt: '2025-10-10T06:10:00Z',
    eta: '2025-10-11T14:10:00Z',
    weightKg: 450,
  },

  // South America
  {
    id: 'SHP-1009',
    status: 'In Transit',
    region: 'South America',
    origin: { name: 'São Paulo, Brazil', lat: -23.5558, lng: -46.6396 },
    destination: { name: 'Buenos Aires, Argentina', lat: -34.6037, lng: -58.3816 },
    departedAt: '2025-10-22T13:00:00Z',
    eta: '2025-10-28T21:30:00Z',
    weightKg: 2000,
  },
  {
    id: 'SHP-1010',
    status: 'Pending',
    region: 'South America',
    origin: { name: 'Lima, Peru', lat: -12.0464, lng: -77.0428 },
    destination: { name: 'Quito, Ecuador', lat: -0.1807, lng: -78.4678 },
    departedAt: '2025-11-06T09:00:00Z',
    eta: '2025-11-09T09:00:00Z',
    weightKg: 320,
  },

  // Edge cases: missing coordinates
  {
    id: 'SHP-1011',
    status: 'In Transit',
    region: 'Europe',
    origin: { name: 'Lisbon, Portugal', lat: null, lng: -9.1393 }, // missing lat
    destination: { name: 'Porto, Portugal', lat: 41.1579, lng: -8.6291 },
    departedAt: '2025-10-18T10:00:00Z',
    eta: '2025-10-20T17:00:00Z',
    weightKg: 380,
  },
  {
    id: 'SHP-1014',
    status: 'Dispatched',
    region: 'Asia',
    origin: { name: 'Jakarta, Indonesia', lat: -6.2088, lng: 106.8456 },
    destination: { name: 'Surabaya, Indonesia', lat: null, lng: 112.7498 }, // missing lat
    departedAt: '2025-11-01T03:00:00Z',
    eta: '2025-11-02T13:00:00Z',
    weightKg: 520,
  },

  // Extreme long routes
  {
    id: 'SHP-2000',
    status: 'In Transit',
    region: 'Europe',
    origin: { name: 'London, UK', lat: 51.5074, lng: -0.1278 },
    destination: { name: 'Sydney, Australia', lat: -33.8688, lng: 151.2093 },
    departedAt: '2025-10-05T07:00:00Z',
    eta: '2025-11-20T12:00:00Z',
    weightKg: 1500,
  },
  {
    id: 'SHP-2004',
    status: 'Delayed',
    region: 'North America',
    origin: { name: 'Anchorage, USA', lat: 61.2181, lng: -149.9003 },
    destination: { name: 'Cape Town, South Africa', lat: -33.9249, lng: 18.4241 },
    departedAt: '2025-10-12T10:10:00Z',
    eta: '2025-11-15T10:10:00Z',
    weightKg: 900,
  },

  // Duplicate IDs
  {
    id: 'SHP-1002', // duplicate of an existing ID
    status: 'In Transit',
    region: 'Europe',
    origin: { name: 'Berlin, Germany', lat: 52.52, lng: 13.405 },
    destination: { name: 'Vienna, Austria', lat: 48.2082, lng: 16.3738 },
    departedAt: '2025-11-07T08:00:00Z',
    eta: '2025-11-09T14:00:00Z',
    weightKg: 800,
  },

  // Out-of-range dates (far past/future)
  {
    id: 'SHP-2002',
    status: 'Delivered',
    region: 'Asia',
    origin: { name: 'Bangkok, Thailand', lat: 13.7563, lng: 100.5018 },
    destination: { name: 'Hanoi, Vietnam', lat: 21.0278, lng: 105.8342 },
    departedAt: '2019-01-01T09:00:00Z', // far past
    eta: '2019-01-03T18:00:00Z',
    weightKg: 300,
  },
  {
    id: 'SHP-2003',
    status: 'Pending',
    region: 'South America',
    origin: { name: 'Bogotá, Colombia', lat: 4.711, lng: -74.0721 },
    destination: { name: 'Santiago, Chile', lat: -33.4489, lng: -70.6693 },
    departedAt: '2031-12-31T23:59:00Z', // far future
    eta: '2032-01-03T12:00:00Z',
    weightKg: 500,
  },
];

// Utility: filter by query params
function withinDateRange(dateISO, start, end) {
  const t = new Date(dateISO).getTime();
  if (start) {
    const s = new Date(start).getTime();
    if (!Number.isFinite(s) || t < s) return false;
  }
  if (end) {
    const e = new Date(end).getTime();
    if (!Number.isFinite(e) || t > e) return false;
  }
  return true;
}

// GET /api/shipments?status&region&startDate&endDate
app.get('/api/shipments', (req, res) => {
  const { status, region, startDate, endDate, schema } = req.query;
  let result = shipments.slice();

  if (status) {
    const statuses = status.split(',').map((s) => s.trim().toLowerCase());
    result = result.filter((sh) => statuses.includes(sh.status.toLowerCase()));
  }

  if (region) {
    const regions = region.split(',').map((r) => r.trim().toLowerCase());
    result = result.filter((sh) => regions.includes(sh.region.toLowerCase()));
  }

  if (startDate || endDate) {
    result = result.filter((sh) => withinDateRange(sh.departedAt, startDate, endDate));
  }

  // Schema toggle: default 'flat' (array of mapped items), optional 'nested'
  if ((schema || 'flat') === 'nested') {
    return res.json({ shipments: result });
  }

  const mapped = result.map((sh) => ({
    id: sh.id,
    status: sh.status,
    date: new Date(sh.departedAt).toISOString().slice(0, 10),
    region: sh.region,
    originName: sh.origin.name,
    originLat: sh.origin.lat,
    originLng: sh.origin.lng,
    destinationName: sh.destination.name,
    destinationLat: sh.destination.lat,
    destinationLng: sh.destination.lng,
  }));

  res.json(mapped);
});

// GET /api/analytics?startDate&endDate
app.get('/api/analytics', (req, res) => {
  const { startDate, endDate } = req.query;
  // filter shipments by date range for analytics
  const filtered = shipments.filter((sh) => withinDateRange(sh.departedAt, startDate, endDate));

  // Shipments by day (counts) -> { day, shipments }
  const byDayMap = new Map();
  for (const sh of filtered) {
    const day = new Date(sh.departedAt).toISOString().slice(0, 10);
    byDayMap.set(day, (byDayMap.get(day) || 0) + 1);
  }
  const shipmentsByDay = Array.from(byDayMap.entries())
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([day, shipments]) => ({ day, shipments }));

  // Status distribution -> { name, value }
  const statusMap = new Map();
  for (const sh of filtered) {
    statusMap.set(sh.status, (statusMap.get(sh.status) || 0) + 1);
  }
  const statusDistribution = Array.from(statusMap.entries()).map(([name, value]) => ({ name, value }));

  // Throughput by month with inbound/outbound counts -> { month, inbound, outbound }
  const byMonthMap = new Map();
  for (const sh of filtered) {
    const month = new Date(sh.departedAt).toISOString().slice(0, 7); // YYYY-MM
    const bucket = byMonthMap.get(month) || { inbound: 0, outbound: 0 };
    // Simple heuristic: Delivered considered inbound completed, In Transit/Dispatched outbound activity
    if (sh.status === 'Delivered') bucket.inbound += 1; else bucket.outbound += 1;
    byMonthMap.set(month, bucket);
  }
  const throughput = Array.from(byMonthMap.entries())
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([month, { inbound, outbound }]) => ({ month, inbound, outbound }));

  res.json({ shipmentsByDay, statusDistribution, throughput });
});

app.listen(PORT, () => {
  console.log(`Mock API server running on http://localhost:${PORT}`);
});