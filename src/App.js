import React, { useEffect, useState } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import ShipmentTracking from './components/ShipmentTracking';
import WarehouseDashboard from './components/WarehouseDashboard';
import LiveStatusUpdates from './components/LiveStatusUpdates';
import Login from './components/Login';
import MapVisualization from './components/MapVisualization';
import AnalyticsReports from './components/AnalyticsReports';
import FuturisticBackground from './components/FuturisticBackground';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [userRole, setUserRole] = useState('admin'); // Simulated authentication
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    // Persist theme between reloads
    const saved = localStorage.getItem('lp-theme');
    if (saved === 'light' || saved === 'dark') setTheme(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem('lp-theme', theme);
  }, [theme]);

  const renderView = () => {
    if (!isAuthenticated) {
      return <Login onLogin={() => setIsAuthenticated(true)} />;
    }

    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'shipments':
        return <ShipmentTracking />;
      case 'warehouse':
        return <WarehouseDashboard />;
      case 'live-status':
        return <LiveStatusUpdates />;
      case 'map':
        return <MapVisualization />;
      case 'analytics':
        return <AnalyticsReports />;
      default:
        return <Dashboard />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className={`min-h-screen app-layer theme-${theme}`}>
      <FuturisticBackground />
      {/* Navigation Header */}
      <nav className="floating-nav">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-glow hc-text">Logistics Portal</h1>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-3 py-2 rounded-md text-sm font-medium neon-btn ${
                  currentView === 'dashboard' ? 'bg-blue-500/20' : ''
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('shipments')}
                className={`px-3 py-2 rounded-md text-sm font-medium neon-btn neon-primary ${
                  currentView === 'shipments' ? 'bg-blue-500/20' : ''
                }`}
              >
                Shipments
              </button>
              <button
                onClick={() => setCurrentView('warehouse')}
                className={`px-3 py-2 rounded-md text-sm font-medium neon-btn ${
                  currentView === 'warehouse' ? 'bg-blue-500/20' : ''
                }`}
              >
                Warehouse
              </button>
              <button
                onClick={() => setCurrentView('live-status')}
                className={`px-3 py-2 rounded-md text-sm font-medium neon-btn ${
                  currentView === 'live-status' ? 'bg-blue-500/20' : ''
                }`}
              >
                Live Status
              </button>
              <button
                onClick={() => setCurrentView('map')}
                className={`px-3 py-2 rounded-md text-sm font-medium neon-btn neon-primary ${
                  currentView === 'map' ? 'bg-blue-500/20' : ''
                }`}
              >
                Map
              </button>
              <button
                onClick={() => setCurrentView('analytics')}
                className={`px-3 py-2 rounded-md text-sm font-medium neon-btn ${
                  currentView === 'analytics' ? 'bg-blue-500/20' : ''
                }`}
              >
                Analytics
              </button>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm hc-text">Welcome, Admin</span>
              <button
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                className="px-3 py-2 rounded-md text-sm font-medium neon-btn"
                title="Toggle theme"
              >
                {theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
              </button>
              
              <button 
                onClick={() => setIsAuthenticated(false)}
                className="px-3 py-2 rounded-md text-sm font-medium neon-btn"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {renderView()}
      </main>
    </div>
  );
}

export default App;
