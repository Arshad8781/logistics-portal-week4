# Logistics Management Web Portal

A React-based web portal for tracking and coordinating shipments, warehouse activities, delivery schedules, and inventory flows with real-time visibility.

## Features

- Shipment Tracking: View and update the status of incoming and outgoing shipments.
- Warehouse Dashboard: Track stored goods, their locations, and quantities.
- Driver/Vehicle Assignment: Assign and manage drivers and transport vehicles.
- Live Status Updates: Monitor logistics status in real-time (simulated).
- Basic Authentication: Role-based login for Admin, Warehouse Manager, and Delivery Staff.

## Technology Stack

- Frontend: React.js, Tailwind CSS
- Backend: Mock API (simulated)
- State Management: React Context API (if needed)
- Authentication: Simulated JWT

## Installation

1. Clone the repository:
   \`\`\`bash
   git clone <repository-url>
   cd logistics-portal
   \`\`\`

2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Start the servers:
   - Backend (mock API):
     \`\`\`bash
     node server.js
     \`\`\`
   - Frontend (React dev server):
     \`\`\`bash
     npm start
     \`\`\`

4. Open [http://localhost:3000](http://localhost:3000) (or the shown port) to view it in the browser.

## Project Structure

- `src/components/`: Contains all the React components.
  - `Dashboard.js`: Main dashboard with overview and quick actions.
  - `ShipmentTracking.js`: Shipment tracking and management.
  - `WarehouseDashboard.js`: Warehouse inventory management.
  - `LiveStatusUpdates.js`: Real-time updates and system status.
  - `Login.js`: Login component (simulated authentication).

## Available Scripts

- `npm start`: Runs the app in development mode.
- `npm test`: Launches the test runner.
- `npm run build`: Builds the app for production.

## Milestones

- Week 1: Project setup, authentication, and dashboard layout.
- Week 2: Build shipment tracking module and driver/vehicle assignment forms.
- Week 3: Develop warehouse dashboard and live status updates module.
- Week 4: Integrate optional map visualization and analytics/reporting module.
- Week 5: Implement role-based access and testing of all modules.
- Week 6: Final optimization, responsive design checks, deployment, and documentation.

## Note

This project uses a mock API (\`server.js\`) and simulated real-time updates for demonstration purposes.

## Backend Configuration (Dev and Prod)

The frontend API client (\`src/services/api.js\`) calls either:
- \`REACT_APP_API_BASE_URL\` if set (e.g., \`http://localhost:5000/api\` or \`https://api.example.com\`), or
- \`/api\` by default, which is proxied to \`http://localhost:5000\` in development via the \`proxy\` field in \`package.json\`.

Recommended setups:
- Development (default):
  - Keep the CRA proxy in \`package.json\`: \`"proxy": "http://localhost:5000"\`
  - Run \`node server.js\` and \`npm start\` side-by-side.
  - Frontend calls to \`/api/...\` are forwarded to the backend without CORS issues.

- Production or remote backend:
  - Create \`.env.local\` with:
    \`\`\`
    REACT_APP_API_BASE_URL=https://your-api-hostname
    \`\`\`
    (include \`/api\` if your backend prefixes routes)
  - Remove or ignore the \`proxy\` in production builds.
  - Backend should expose:
    - \`GET /shipments?status&startDate&endDate&region\`
    - \`GET /analytics?startDate&endDate\`

## Mock Data and Edge Cases

The mock API includes:
- Multiple regions (North America, Europe, Asia, South America)
- Mixed statuses (In Transit, Dispatched, Delivered, Delayed, Pending)
- Varied weights including extreme values for stress testing
- Entries with missing coordinates to simulate data quality issues

Frontend safeguards:
- The API client filters out shipments with invalid coordinates to prevent map errors.
- Charts aggregate by day and month, handling sparse datasets.