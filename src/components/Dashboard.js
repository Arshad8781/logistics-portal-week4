import React from 'react';
import { motion } from 'framer-motion';

const NeonButton = ({ children, onClick, className = '', ...props }) => {
  const handleClick = (e) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    btn.appendChild(ripple);
    setTimeout(() => {
      ripple.remove();
    }, 600);
    onClick && onClick(e);
  };
  return (
    <button {...props} onClick={handleClick} className={`neon-btn ${className}`}>
      {children}
    </button>
  );
};

const Dashboard = () => {
  const quickStats = [
    { title: 'Active Shipments', value: '12', color: 'blue', icon: '📦' },
    { title: 'Warehouse Items', value: '245', color: 'green', icon: '🏭' },
    { title: 'Pending Deliveries', value: '8', color: 'yellow', icon: '🚚' },
    { title: 'Today\'s Updates', value: '23', color: 'purple', icon: '📊' },
  ];

  const recentActivities = [
    { action: 'New shipment created', time: '2 min ago', user: 'Admin' },
    { action: 'Inventory updated', time: '15 min ago', user: 'Warehouse Manager' },
    { action: 'Delivery completed', time: '1 hour ago', user: 'Driver' },
    { action: 'Low stock alert', time: '3 hours ago', user: 'System' },
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
        <p className="text-gray-600">Welcome to your logistics management portal</p>
      </div>

      {/* Quick Stats - glassmorphic with tilt */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {quickStats.map((stat, index) => (
          <motion.div
            key={index}
            className="glass-card p-4 rounded-lg border"
            whileHover={{ scale: 1.02 }}
            onMouseMove={(e) => {
              const card = e.currentTarget;
              const rect = card.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              const rotateY = ((x / rect.width) - 0.5) * 12;
              const rotateX = ((y / rect.height) - 0.5) * -12;
              card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-200">{stat.title}</p>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </div>
              <div className="text-3xl">{stat.icon}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <motion.div className="glass-card p-6 rounded-lg border"
          whileHover={{ scale: 1.02 }}
        >
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <NeonButton 
              onClick={() => window.location.href = '#shipments'}
              className="neon-primary p-4 rounded-lg w-full text-center"
            >
              <div className="text-2xl mb-2">📦</div>
              <div className="font-medium">Track Shipment</div>
            </NeonButton>
            <NeonButton 
              onClick={() => window.location.href = '#warehouse'}
              className="p-4 rounded-lg w-full text-center"
            >
              <div className="text-2xl mb-2">🏭</div>
              <div className="font-medium">View Inventory</div>
            </NeonButton>
            <NeonButton 
              onClick={() => window.location.href = '#live-status'}
              className="neon-primary p-4 rounded-lg w-full text-center"
            >
              <div className="text-2xl mb-2">📡</div>
              <div className="font-medium">Live Updates</div>
            </NeonButton>
            <NeonButton className="p-4 rounded-lg w-full text-center">
              <div className="text-2xl mb-2">📊</div>
              <div className="font-medium">Reports</div>
            </NeonButton>
          </div>
        </motion.div>

        {/* Recent Activities */}
        <motion.div className="glass-card p-6 rounded-lg border" whileHover={{ scale: 1.02 }}>
          <h3 className="text-lg font-semibold mb-4">Recent Activities</h3>
          <div className="space-y-3">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 hover:bg-blue-500/10 rounded">
                <div>
                  <p className="font-medium text-white">{activity.action}</p>
                  <p className="text-sm text-blue-100">by {activity.user}</p>
                </div>
                <span className="text-sm text-blue-100">{activity.time}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* System Status */}
      <motion.div className="mt-6 glass-card p-6 rounded-lg border" whileHover={{ scale: 1.01 }}>
        <h3 className="text-lg font-semibold mb-4">System Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 border rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
            <div className="font-medium">API Services</div>
            <div className="text-sm text-gray-600">All Systems Operational</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
            <div className="font-medium">Database</div>
            <div className="text-sm text-gray-600">Connected</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
            <div className="font-medium">Live Updates</div>
            <div className="text-sm text-gray-600">Active</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
            <div className="font-medium">Security</div>
            <div className="text-sm text-gray-600">Protected</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;