'use client';
import { useState, useEffect } from 'react';
import { Activity, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

export default function Dashboard() {
  const [activities, setActivities] = useState([]);
  const [metrics, setMetrics] = useState({
    ordersProcessed: 0,
    costSaved: 0,
    agentsActive: 4
  });

  useEffect(() => {
    // Simulate real-time AI agent activities
    const mockActivities = [
      {
        id: 1,
        agent: 'Procurement Agent',
        action: 'Automatically ordered 5000m cotton from Supplier X',
        reason: 'Predicted 15% price hike in next 2 weeks',
        time: '2 min ago',
        type: 'success'
      },
      {
        id: 2,
        agent: 'Production Agent',
        action: 'Reduced machine speed on Line 3 by 20%',
        reason: 'Detected quality anomaly in fabric',
        time: '5 min ago',
        type: 'warning'
      },
      {
        id: 3,
        agent: 'Logistics Agent',
        action: 'Rerouted shipment to Chittagong port',
        reason: 'Avoided 3-day delay at Dhaka port',
        time: '12 min ago',
        type: 'success'
      },
      {
        id: 4,
        agent: 'Quality Agent',
        action: 'Rejected batch #4521 - color mismatch',
        reason: 'AI vision detected 8% deviation',
        time: '18 min ago',
        type: 'alert'
      }
    ];
    setActivities(mockActivities);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          Agentic AI Supply Chain Orchestrator
        </h1>
        <p className="text-gray-400">
          Autonomous AI Agents Managing Your RMG Factory in Real-Time
        </p>
      </header>

      {/* Metrics Cards */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <MetricCard
          icon={<Activity />}
          label="Orders Processed"
          value={metrics.ordersProcessed}
          color="blue"
        />
        <MetricCard
          icon={<TrendingUp />}
          label="Cost Saved (BDT)"
          value={`${metrics.costSaved.toLocaleString()}`}
          color="green"
        />
        <MetricCard
          icon={<CheckCircle />}
          label="Active Agents"
          value={metrics.agentsActive}
          color="purple"
        />
      </div>

      {/* Activity Feed */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-2xl font-semibold mb-4">
          Live Agent Activities
        </h2>
        <div className="space-y-4">
          {activities.map((activity) => (
            <ActivityItem key={activity.id} activity={activity} />
          ))}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, color }) {
  const colors = {
    blue: 'bg-blue-500/20 text-blue-400',
    green: 'bg-green-500/20 text-green-400',
    purple: 'bg-purple-500/20 text-purple-400'
  };

  return (
    <div className={`p-6 rounded-lg ${colors[color]}`}>
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}

function ActivityItem({ activity }) {
  const icons = {
    success: <CheckCircle className="text-green-400" />,
    warning: <AlertCircle className="text-yellow-400" />,
    alert: <AlertCircle className="text-red-400" />
  };

  return (
    <div className="bg-gray-700/50 p-4 rounded-lg flex items-start gap-4">
      {icons[activity.type]}
      <div className="flex-1">
        <div className="font-semibold">{activity.agent}</div>
        <div className="text-gray-300">{activity.action}</div>
        <div className="text-sm text-gray-500 mt-1">
          Reason: {activity.reason}
        </div>
      </div>
      <div className="text-sm text-gray-500">{activity.time}</div>
    </div>
  );
}