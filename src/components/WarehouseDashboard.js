import React, { useState, useEffect } from 'react';

const WarehouseDashboard = () => {
  const [warehouseData, setWarehouseData] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // Mock data - in real app, this would come from API
  const mockWarehouseData = [
    { id: 1, productName: 'Laptop Dell XPS', sku: 'DLXPS001', quantity: 50, location: 'A1-02', status: 'In Stock', lastUpdated: '2024-01-15' },
    { id: 2, productName: 'Wireless Mouse', sku: 'WM001', quantity: 120, location: 'B2-15', status: 'In Stock', lastUpdated: '2024-01-15' },
    { id: 3, productName: 'Mechanical Keyboard', sku: 'MK002', quantity: 0, location: 'C3-08', status: 'Out of Stock', lastUpdated: '2024-01-14' },
    { id: 4, productName: 'Monitor 24"', sku: 'MON24', quantity: 25, location: 'A1-05', status: 'Low Stock', lastUpdated: '2024-01-15' },
    { id: 5, productName: 'USB-C Cable', sku: 'USBC01', quantity: 200, location: 'B3-12', status: 'In Stock', lastUpdated: '2024-01-13' },
  ];

  useEffect(() => {
    // Simulate API call with loading state and potential error
    setLoading(true);
    setError('');
    const timer = setTimeout(() => {
      try {
        setWarehouseData(mockWarehouseData);
        setLoading(false);
      } catch (e) {
        setError('Failed to load warehouse data.');
        setLoading(false);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [reloadKey]);

  const filteredData = warehouseData.filter(item => {
    const matchesFilter = filter === 'all' || item.status === filter;
    const matchesSearch = item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status) => {
    const statusColors = {
      'In Stock': 'bg-green-500/20 text-green-300 border border-green-300/30',
      'Out of Stock': 'bg-red-500/20 text-red-300 border border-red-300/30',
      'Low Stock': 'bg-yellow-500/20 text-yellow-300 border border-yellow-300/30'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>
        {status}
      </span>
    );
  };

  const stats = {
    totalItems: warehouseData.length,
    inStock: warehouseData.filter(item => item.status === 'In Stock').length,
    outOfStock: warehouseData.filter(item => item.status === 'Out of Stock').length,
    lowStock: warehouseData.filter(item => item.status === 'Low Stock').length,
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-blue-200">Warehouse Dashboard</h1>
        <p className="text-blue-200/70">Manage and track inventory across warehouse locations</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {loading ? (
          [1,2,3,4].map((i) => (
            <div key={i} className="glass-card p-4 rounded-lg border animate-pulse">
              <div className="h-4 w-1/3 bg-blue-200/20 rounded mb-3" />
              <div className="h-6 w-1/4 bg-blue-200/20 rounded" />
            </div>
          ))
        ) : (
          <>
            <div className="glass-card p-4 rounded-lg border">
              <h3 className="text-lg font-semibold text-blue-200">Total Items</h3>
              <p className="text-2xl font-bold text-white">{stats.totalItems}</p>
            </div>
            <div className="glass-card p-4 rounded-lg border">
              <h3 className="text-lg font-semibold text-blue-200">In Stock</h3>
              <p className="text-2xl font-bold text-green-300">{stats.inStock}</p>
            </div>
            <div className="glass-card p-4 rounded-lg border">
              <h3 className="text-lg font-semibold text-blue-200">Out of Stock</h3>
              <p className="text-2xl font-bold text-red-300">{stats.outOfStock}</p>
            </div>
            <div className="glass-card p-4 rounded-lg border">
              <h3 className="text-lg font-semibold text-blue-200">Low Stock</h3>
              <p className="text-2xl font-bold text-yellow-300">{stats.lowStock}</p>
            </div>
          </>
        )}
      </div>

      {/* Filters and Search */}
      <div className="glass-card p-4 rounded-lg border mb-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="flex gap-4">
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border rounded px-3 py-2 bg-transparent text-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="all">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Low Stock">Low Stock</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="Search products or SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border rounded px-3 py-2 bg-transparent text-blue-200 placeholder-blue-200/60 focus:outline-none focus:ring-2 focus:ring-blue-400 md:w-64"
          />
        </div>
        {error && (
          <div className="mt-4 glass-card p-4 rounded-lg border">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold hc-text">Could not load inventory</h2>
                <p className="text-blue-100">{error}</p>
              </div>
              <button className="neon-btn neon-primary px-4 py-2 rounded" onClick={() => setReloadKey((k) => k + 1)}>Retry</button>
            </div>
          </div>
        )}
      </div>

      {/* Inventory Table */}
      <div className="glass-card rounded-lg border overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6 animate-pulse">
              <div className="h-4 w-1/2 bg-blue-200/20 rounded mb-4" />
              {[1,2,3,4,5].map((i) => (
                <div key={i} className="h-10 bg-blue-200/10 rounded mb-2" />
              ))}
            </div>
          ) : (
            <table className="min-w-full divide-y divide-blue-200/10">
            <thead className="bg-transparent">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-200/80 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-200/80 uppercase tracking-wider">
                  SKU
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-blue-100 uppercase tracking-wider">
                  Last Updated
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-200/10">
              {filteredData.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-blue-500/10">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{item.productName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-blue-100">{item.sku}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-white">{item.quantity}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-blue-100">{item.location}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(item.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-100">
                    {item.lastUpdated}
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          )}
        </div>
      </div>

      {!loading && filteredData.length === 0 && (
        <div className="text-center py-8 text-blue-100">
          No inventory items found matching your criteria.
        </div>
      )}
    </div>
  );
};

export default WarehouseDashboard;