import React, { useEffect, useMemo, useState } from 'react';
import { getAnalytics } from '../services/api';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

const defaultAnalytics = {
  shipmentsByDay: [],
  statusDistribution: [],
  throughput: [],
};

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const AnalyticsReports = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analytics, setAnalytics] = useState(defaultAnalytics);
  const [showInbound, setShowInbound] = useState(true);
  const [showOutbound, setShowOutbound] = useState(true);
  const [showShipments, setShowShipments] = useState(true);
  const [showMovingAvg, setShowMovingAvg] = useState(true);
  const [usedFallback, setUsedFallback] = useState(false);

  const parseDate = (d) => new Date(d);

  // Initialize filters from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sd = params.get('startDate') || '';
    const ed = params.get('endDate') || '';
    const si = params.get('showInbound');
    const so = params.get('showOutbound');
    const ss = params.get('showShipments');
    const sma = params.get('showMovingAvg');
    if (sd) setStartDate(sd);
    if (ed) setEndDate(ed);
    if (si !== null) setShowInbound(si === 'true');
    if (so !== null) setShowOutbound(so === 'true');
    if (ss !== null) setShowShipments(ss === 'true');
    if (sma !== null) setShowMovingAvg(sma === 'true');
  }, []);

  // Persist filters in URL whenever they change
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const setParam = (k, v) => {
      if (v === '' || v === undefined || v === null) params.delete(k); else params.set(k, String(v));
    };
    setParam('startDate', startDate);
    setParam('endDate', endDate);
    setParam('showInbound', showInbound);
    setParam('showOutbound', showOutbound);
    setParam('showShipments', showShipments);
    setParam('showMovingAvg', showMovingAvg);
    const qs = params.toString();
    const url = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    window.history.replaceState(null, '', url);
  }, [startDate, endDate, showInbound, showOutbound, showShipments, showMovingAvg]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getAnalytics({ startDate: startDate || undefined, endDate: endDate || undefined });
        setAnalytics({
          shipmentsByDay: data.shipmentsByDay || [],
          statusDistribution: data.statusDistribution || [],
          throughput: data.throughput || [],
        });
      } catch (e) {
        // Graceful fallback with sample data when backend is down
        setError(e.message || 'Failed to load analytics');
        setAnalytics({
          shipmentsByDay: [
            { day: '2025-10-01', shipments: 3 },
            { day: '2025-10-02', shipments: 4 },
            { day: '2025-10-03', shipments: 2 },
            { day: '2025-10-04', shipments: 5 },
            { day: '2025-10-05', shipments: 6 },
          ],
          statusDistribution: [
            { name: 'Delivered', value: 8 },
            { name: 'In Transit', value: 6 },
            { name: 'Pending', value: 3 },
            { name: 'Delayed', value: 2 },
          ],
          throughput: [
            { month: '2025-10', inbound: 8, outbound: 10 },
            { month: '2025-11', inbound: 6, outbound: 12 },
          ],
        });
        setUsedFallback(true);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [startDate, endDate]);

  const shipmentsByDaySanitized = useMemo(() => {
    const s = Array.isArray(analytics.shipmentsByDay) ? analytics.shipmentsByDay : [];
    const filtered = s
      .map((d) => ({ day: d.day, shipments: Math.max(0, Number(d.shipments || 0)) }))
      .filter((d) => {
        const dt = parseDate(d.day);
        return (
          (!startDate || dt >= parseDate(startDate)) && (!endDate || dt <= parseDate(endDate))
        );
      })
      .sort((a, b) => parseDate(a.day) - parseDate(b.day));
    return filtered;
  }, [analytics.shipmentsByDay, startDate, endDate]);

  const shipmentsMA7 = useMemo(() => {
    const windowSize = 7;
    const values = shipmentsByDaySanitized.map((d) => d.shipments);
    const result = [];
    for (let i = 0; i < values.length; i++) {
      const start = Math.max(0, i - windowSize + 1);
      const subset = values.slice(start, i + 1);
      const avg = subset.reduce((a, b) => a + b, 0) / subset.length;
      result.push({ day: shipmentsByDaySanitized[i]?.day, movingAvg: Number(avg.toFixed(2)) });
    }
    return result;
  }, [shipmentsByDaySanitized]);

  const shipmentsSeriesData = useMemo(() => {
    return shipmentsByDaySanitized.map((d, i) => ({ ...d, movingAvg: shipmentsMA7[i]?.movingAvg || 0 }));
  }, [shipmentsByDaySanitized, shipmentsMA7]);

  const statusDistributionSanitized = useMemo(() => {
    const s = Array.isArray(analytics.statusDistribution) ? analytics.statusDistribution : [];
    const grouped = s.reduce((acc, cur) => {
      const name = cur.name || 'Unknown';
      const value = Math.max(0, Number(cur.value || 0));
      acc[name] = (acc[name] || 0) + value;
      return acc;
    }, {});
    const arr = Object.entries(grouped).map(([name, value]) => ({ name, value }));
    arr.sort((a, b) => b.value - a.value);
    return arr;
  }, [analytics.statusDistribution]);

  const throughputSanitized = useMemo(() => {
    const t = Array.isArray(analytics.throughput) ? analytics.throughput : [];
    const arr = t.map((d) => ({
      month: d.month,
      inbound: Math.max(0, Number(d.inbound || 0)),
      outbound: Math.max(0, Number(d.outbound || 0)),
    }));
    arr.sort((a, b) => (a.month > b.month ? 1 : a.month < b.month ? -1 : 0));
    return arr;
  }, [analytics.throughput]);

  const totalShipments = useMemo(() => shipmentsByDaySanitized.reduce((sum, d) => sum + d.shipments, 0), [shipmentsByDaySanitized]);
  const totalInbound = useMemo(() => throughputSanitized.reduce((sum, d) => sum + d.inbound, 0), [throughputSanitized]);
  const totalOutbound = useMemo(() => throughputSanitized.reduce((sum, d) => sum + d.outbound, 0), [throughputSanitized]);
  const deliveredCount = useMemo(() => {
    const delivered = statusDistributionSanitized.find((s) => s.name.toLowerCase().includes('delivered'));
    return delivered ? delivered.value : 0;
  }, [statusDistributionSanitized]);
  const delayedCount = useMemo(() => {
    const delayed = statusDistributionSanitized.find((s) => s.name.toLowerCase().includes('delay'));
    return delayed ? delayed.value : 0;
  }, [statusDistributionSanitized]);
  const deliveredRate = useMemo(() => {
    const denom = totalShipments || deliveredCount + delayedCount;
    return denom ? Math.round(((deliveredCount / denom) * 100)) : 0;
  }, [deliveredCount, delayedCount, totalShipments]);
  const avgPerDay = useMemo(() => {
    const days = shipmentsByDaySanitized.length || 1;
    return Number((totalShipments / days).toFixed(1));
  }, [totalShipments, shipmentsByDaySanitized]);
  const peak = useMemo(() => {
    return shipmentsByDaySanitized.reduce(
      (max, d) => (d.shipments > max.shipments ? d : max),
      { day: '—', shipments: 0 }
    );
  }, [shipmentsByDaySanitized]);

  const kpis = useMemo(() => [
    { title: 'Total Shipments', value: totalShipments, sub: `Avg/day ${avgPerDay}` },
    { title: 'On-time Delivery', value: `${deliveredRate}%`, sub: `Delivered ${deliveredCount}` },
    { title: 'Inbound vs Outbound', value: `${totalInbound}:${totalOutbound}`, sub: 'Total throughput' },
    { title: 'Peak Day', value: peak.day, sub: `${peak.shipments} shipments` },
  ], [totalShipments, avgPerDay, deliveredRate, deliveredCount, totalInbound, totalOutbound, peak]);

  const totalStatus = useMemo(() => statusDistributionSanitized.reduce((sum, s) => sum + s.value, 0), [statusDistributionSanitized]);

  const LineTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    const shipmentsVal = payload.find((p) => p.dataKey === 'shipments')?.value ?? 0;
    const maVal = payload.find((p) => p.dataKey === 'movingAvg')?.value ?? undefined;
    return (
      <div className="bg-white border rounded px-3 py-2 text-sm shadow">
        <div className="font-semibold">{label}</div>
        <div>Shipments: {shipmentsVal}</div>
        {maVal !== undefined && <div>7d MA: {maVal}</div>}
      </div>
    );
  };

  const PieTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const p = payload[0];
    const name = p?.name ?? '—';
    const value = p?.value ?? 0;
    const pct = totalStatus ? Math.round((value / totalStatus) * 100) : 0;
    return (
      <div className="bg-white border rounded px-3 py-2 text-sm shadow">
        <div className="font-semibold">{name}</div>
        <div>Count: {value}</div>
        <div>Percent: {pct}%</div>
      </div>
    );
  };

  const BarTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    const inbound = payload.find((p) => p.dataKey === 'inbound')?.value ?? 0;
    const outbound = payload.find((p) => p.dataKey === 'outbound')?.value ?? 0;
    const total = inbound + outbound;
    const pi = total ? Math.round((inbound / total) * 100) : 0;
    const po = total ? Math.round((outbound / total) * 100) : 0;
    return (
      <div className="bg-white border rounded px-3 py-2 text-sm shadow">
        <div className="font-semibold">{label}</div>
        <div>Inbound: {inbound} ({pi}%)</div>
        <div>Outbound: {outbound} ({po}%)</div>
      </div>
    );
  };

  const exportData = (type = 'csv', dataset = 'shipmentsByDay') => {
    const rowsMap = {
      shipmentsByDay: [['Day', 'Shipments', 'MovingAvg'], ...shipmentsSeriesData.map((d) => [d.day, d.shipments, d.movingAvg])],
      statusDistribution: [['Status', 'Count'], ...statusDistributionSanitized.map((d) => [d.name, d.value])],
      throughput: [['Month', 'Inbound', 'Outbound'], ...throughputSanitized.map((d) => [d.month, d.inbound, d.outbound])],
    };
    const rows = rowsMap[dataset] || [];
    if (type === 'csv') {
      const csv = rows.map((r) => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `analytics-${dataset}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const json = JSON.stringify(rows, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `analytics-${dataset}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Analytics & Reporting</h1>
            <p className="text-gray-600">Operational KPIs, trends, and distribution</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => exportData('csv', 'shipmentsByDay')} className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Export Shipments CSV</button>
            <button onClick={() => exportData('csv', 'throughput')} className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Export Throughput CSV</button>
            <button onClick={() => exportData('json', 'statusDistribution')} className="px-3 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-800">Export Status JSON</button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-3 bg-white p-4 rounded-lg shadow border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Start Date</label>
              <input type="date" className="w-full border rounded px-2 py-2" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">End Date</label>
              <input type="date" className="w-full border rounded px-2 py-2" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2"><input type="checkbox" checked={showShipments} onChange={() => setShowShipments((v) => !v)} /> Shipments</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={showInbound} onChange={() => setShowInbound((v) => !v)} /> Inbound</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={showOutbound} onChange={() => setShowOutbound((v) => !v)} /> Outbound</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={showMovingAvg} onChange={() => setShowMovingAvg((v) => !v)} /> 7d Moving Avg</label>
            </div>
          </div>
          {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
          {loading && <div className="mt-2 text-sm text-gray-600">Loading analytics...</div>}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi) => (
          <div key={kpi.title} className="glass-card p-4 rounded-lg border">
            <div className="text-sm text-gray-500">{kpi.title}</div>
            <div className="text-2xl font-bold text-gray-800">{kpi.value}</div>
            <div className="text-xs text-green-600">{kpi.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart: Shipments by Day */}
        <div className="glass-card p-6 rounded-lg border chart-tilt">
          <h3 className="text-lg font-semibold mb-4">Shipments by Day</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={shipmentsSeriesData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip content={<LineTooltip />} />
                <Legend />
                {showShipments && <Line type="monotone" dataKey="shipments" stroke="#3b82f6" strokeWidth={2} dot={false} />}
                {showMovingAvg && <Line type="monotone" dataKey="movingAvg" stroke="#f59e0b" strokeWidth={2} dot={false} strokeDasharray="6 4" />}
              </LineChart>
            </ResponsiveContainer>
          </div>
          {!loading && shipmentsByDaySanitized.length === 0 && (
            <div className="mt-2 text-sm text-gray-600">No shipments data for selected filters{usedFallback ? ' (showing sample data).' : '.'}</div>
          )}
        </div>

        {/* Pie Chart: Status Distribution */}
        <div className="glass-card p-6 rounded-lg border chart-tilt">
          <h3 className="text-lg font-semibold mb-4">Shipment Status Distribution</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statusDistributionSanitized} dataKey="value" nameKey="name" outerRadius={100} label>
                  {statusDistributionSanitized.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {!loading && statusDistributionSanitized.length === 0 && (
            <div className="mt-2 text-sm text-gray-600">No status distribution available{usedFallback ? ' (sample data active).' : '.'}</div>
          )}
        </div>
      </div>

      {/* Bar Chart: Warehouse Throughput */}
      <div className="mt-6 glass-card p-6 rounded-lg border chart-tilt">
        <h3 className="text-lg font-semibold mb-4">Warehouse Throughput (Inbound vs Outbound)</h3>
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
            <BarChart data={throughputSanitized} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip content={<BarTooltip />} />
              <Legend />
              {showInbound && <Bar dataKey="inbound" fill="#10b981" stackId="throughput" />}
              {showOutbound && <Bar dataKey="outbound" fill="#f59e0b" stackId="throughput" />}
            </BarChart>
          </ResponsiveContainer>
        </div>
        {!loading && throughputSanitized.length === 0 && (
          <div className="mt-2 text-sm text-gray-600">No throughput data available for selected filters{usedFallback ? ' (using sample data).' : '.'}</div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsReports;