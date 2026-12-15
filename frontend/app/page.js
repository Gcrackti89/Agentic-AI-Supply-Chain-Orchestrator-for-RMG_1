'use client';
import { useState, useEffect } from 'react';
import { Activity, TrendingUp, AlertCircle, CheckCircle, Cpu, Zap, ShieldAlert, Check, X, Send, Factory, Blocks, Handshake, Leaf, Wrench, FileText, Brain, Network, ThermometerSun, Wind, Play, Pause, BarChart3, Gauge, Clock, Percent, Droplets, Users, Shield, ShieldCheck, Timer, Package, Truck } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [activities, setActivities] = useState([
    { id: 1, agent: "Procurement Agent", action: "Prepared a 5,000 m cotton purchase order — awaiting approval", reason: "Forecast suggests a 4–6% price rise in 2 weeks (confidence 81%)", type: "success", time: "Just now" },
    { id: 2, agent: "Production Agent", action: "Reduced machine speed on Line 3 by 20%", reason: "Detected quality anomaly in fabric", type: "warning", time: "1 min ago" }
  ]);
  const [chartData, setChartData] = useState([
    { time: '10:00', price: 195, efficiency: 82 },
    { time: '10:01', price: 202, efficiency: 85 },
    { time: '10:02', price: 188, efficiency: 88 },
    { time: '10:03', price: 210, efficiency: 84 },
    { time: '10:04', price: 215, efficiency: 90 },
    { time: '10:05', price: 208, efficiency: 92 }
  ]);
  const [agentsHealth, setAgentsHealth] = useState([
    { name: "Procurement Agent", status: "Online", cpu: 45, confidence: 92 },
    { name: "Production Agent", status: "Online", cpu: 68, confidence: 88 },
    { name: "Logistics Agent", status: "Online", cpu: 32, confidence: 95 },
    { name: "Quality Agent", status: "Online", cpu: 81, confidence: 89 }
  ]);
  const [approvals, setApprovals] = useState([
    { id: 101, agent: "Procurement Agent", title: "High-Value Material Order", description: "Approve an $18,400 cotton order from Supplier Z? Above the BDT 50,000 approval limit. Confidence 88%.", impact: "High" },
    { id: 102, agent: "Production Agent", title: "Slow Line 3 and Inspect", description: "Line 3 defect rate is 4.2%, above the 3% limit. Confidence 91%.", impact: "Critical" }
  ]);
  const [metrics, setMetrics] = useState({
    ordersProcessed: 128,
    costSaved: 184500,
    agentsActive: 6
  });
  const [digitalTwin, setDigitalTwin] = useState([
    { id: 1, name: "Line 1 - Cutting", status: "Running", efficiency: 89, temp: 36, speed: 95, error_rate: 0.8, vibration: 2.4 },
    { id: 2, name: "Line 2 - Sewing A", status: "Running", efficiency: 92, temp: 38, speed: 100, error_rate: 1.1, vibration: 3.1 },
    { id: 3, name: "Line 3 - Sewing B", status: "Running", efficiency: 74, temp: 46, speed: 80, error_rate: 4.2, vibration: 7.8 },
    { id: 4, name: "Line 4 - Finishing", status: "Running", efficiency: 95, temp: 35, speed: 105, error_rate: 0.5, vibration: 2.0 },
    { id: 5, name: "Line 5 - Packaging", status: "Running", efficiency: 91, temp: 34, speed: 98, error_rate: 0.7, vibration: 2.2 }
  ]);
  const [blockchain, setBlockchain] = useState([
    { index: 0, timestamp: "10:00", event: "Genesis Block", details: "RMG Orchestrator Ledger Initialized", hash: "00008fa9e2a843efc", prev_hash: "0" }
  ]);
  const [negotiation, setNegotiation] = useState({
    status: "Idle",
    item: "Premium Cotton Fabric",
    current_bid: 224,
    logs: [
      "Target price set by manager: 205 BDT/meter",
      "Supplier A opening offer: 232 BDT/meter"
    ]
  });
  const [carbon, setCarbon] = useState({ total_co2: 1840, reduction_rate: 12.4, intensity: 2.1, energy_mix: { solar: 35, grid: 65 } });
  const [predictiveMaintenance, setPredictiveMaintenance] = useState([
    { line_id: 3, anomaly: "High Vibration & Temperature detected", rul: 38, recommended: "Replace belt & lubricate bearings" }
  ]);
  const [smartContracts, setSmartContracts] = useState([
    { id: "SC-9912", party: "Fabric Co", terms: "Quality > 95%, On-time Delivery", payout: "4,250 USD", status: "Pending Verification" }
  ]);
  const [rlOptimization, setRlOptimization] = useState({
    reward_history: [10, 25, 42, 60, 85, 95, 110, 118, 125, 128],
    optimal_action: "Rerouted Shipment from Port Dhaka to Chittagong to minimize congestion delay",
    efficiency_gain: 6.8
  });
  const [federatedLearning, setFederatedLearning] = useState([
    { node: "Dhaka Factory", status: "Active", weights_sent: true, local_accuracy: 92.4 },
    { node: "Chittagong Factory", status: "Active", weights_sent: true, local_accuracy: 91.1 },
    { node: "Gazipur Factory", status: "Active", weights_sent: false, local_accuracy: 89.8 }
  ]);
  const [commandInput, setCommandInput] = useState('');
  const [commandResponse, setCommandResponse] = useState('');
  const [commandLoading, setCommandLoading] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);

  const sendCommand = async (text) => {
    setCommandLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch (parseErr) {
        console.error("Failed to parse API response JSON:", parseErr);
      }
      setCommandResponse(data.response || 'No response');
      setTimeout(() => setCommandResponse(''), 6000);
    } catch (err) {
      setCommandResponse('Connection error. Is the backend running?');
      setTimeout(() => setCommandResponse(''), 6000);
    } finally {
      setCommandLoading(false);
    }
  };

  useEffect(() => {
    let ws;
    let reconnectTimer;

    const connectWebSocket = () => {
      ws = new WebSocket('ws://localhost:8000/ws/activities');

      ws.onopen = () => {
        console.log('WebSocket connected');
        setBackendConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          if (!event || !event.data) return;
          const message = JSON.parse(event.data);
          if (!message || typeof message !== 'object') return;
          if (message.type === 'init') {
            setActivities(message.activities || []);
            setChartData(message.chartData || []);
            setAgentsHealth(message.agentsHealth || []);
            setDigitalTwin(message.digital_twin || []);
            setBlockchain(message.blockchain || []);
            setNegotiation(message.negotiation || { status: "Idle", item: "", current_bid: 0, logs: [] });
            setCarbon(message.carbon || { total_co2: 0, reduction_rate: 0, intensity: 0, energy_mix: {} });
            setPredictiveMaintenance(message.predictive_maintenance || []);
            setSmartContracts(message.smart_contracts || []);
            setRlOptimization(message.rl_optimization || { reward_history: [], optimal_action: "", efficiency_gain: 0 });
            setFederatedLearning(message.federated_learning || []);
            setApprovals(message.approvals || []);
            setMetrics(message.metrics || {
              ordersProcessed: 128,
              costSaved: 184500,
              agentsActive: 6
            });
          } else if (message.type === 'update') {
            if (message.digital_twin) setDigitalTwin(message.digital_twin);
            if (message.blockchain) setBlockchain(message.blockchain);
            if (message.negotiation) setNegotiation(message.negotiation);
            if (message.carbon) setCarbon(message.carbon);
            if (message.predictive_maintenance) setPredictiveMaintenance(message.predictive_maintenance);
            if (message.smart_contracts) setSmartContracts(message.smart_contracts);
            if (message.rl_optimization) setRlOptimization(message.rl_optimization);
            if (message.federated_learning) setFederatedLearning(message.federated_learning);
            if (message.metrics) setMetrics(message.metrics);

            if (message.chartData) {
              setChartData((prev) => [...prev.slice(1), message.chartData]);
            }
            if (message.agentsHealth) {
              setAgentsHealth(message.agentsHealth);
            }
            if (message.activity) {
              setActivities((prev) => [message.activity, ...prev].slice(0, 8));
            }
            if (message.approval) {
              setApprovals((prev) => [message.approval, ...prev].slice(0, 5));
            }
          }
        } catch (jsonErr) {
          console.error("Error parsing WebSocket JSON payload:", jsonErr);
        }
      };

      ws.onerror = (err) => {
        console.error('WebSocket error:', err);
        setBackendConnected(false);
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected, attempting reconnect...');
        setBackendConnected(false);
        reconnectTimer = setTimeout(connectWebSocket, 3000);
      };
    };

    connectWebSocket();


    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, []);

  const handleCommandSubmit = async (e) => {
    e.preventDefault();
    if (!commandInput.trim() || commandLoading) return;
    await sendCommand(commandInput);
    setCommandInput('');
  };

  const handleApprove = (id) => {
    const item = approvals.find(a => a.id === id);
    setApprovals(prev => prev.filter(a => a.id !== id));
    setActivities(prev => [{
      id: Date.now(),
      agent: 'Human-in-the-Loop',
      action: `Approved: ${item ? item.title : 'agent proposal'}`,
      reason: 'Human approval recorded in audit trail',
      time: 'Just now',
      type: 'success'
    }, ...prev].slice(0, 8));
  };

  const handleReject = (id) => {
    const item = approvals.find(a => a.id === id);
    setApprovals(prev => prev.filter(a => a.id !== id));
    setActivities(prev => [{
      id: Date.now(),
      agent: 'Human-in-the-Loop',
      action: `Rejected: ${item ? item.title : 'agent proposal'}`,
      reason: 'Human decision recorded; agent must revise the proposal',
      time: 'Just now',
      type: 'warning'
    }, ...prev].slice(0, 8));
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-8 font-sans selection:bg-indigo-500/30">
      <header className="mb-8 border-b border-gray-800 pb-6">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Agentic AI Supply Chain Orchestrator
            </h1>
            <p className="text-gray-400 text-lg">
              Pilot simulation with sample factory data — human approval for every risky decision
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 rounded-full border border-indigo-500/20">
            <div className={`w-2 h-2 rounded-full ${backendConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></div>
            <span className="text-sm font-medium text-indigo-300">
              {backendConnected ? 'Pilot System Online' : 'Sample Data Mode'}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <form onSubmit={handleCommandSubmit} className="flex gap-3">
            <input
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder="Give a command... e.g. 'halt line 3', 'negotiate cotton', 'sync federated learning'"
              className="flex-1 px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-colors"
              disabled={commandLoading}
            />
            <button
              type="submit"
              disabled={commandLoading || !commandInput.trim()}
              className="px-5 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium text-white transition-colors flex items-center gap-2"
            >
              <Send size={18} />
              {commandLoading ? 'Sending...' : 'Send'}
            </button>
          </form>
          {commandResponse && (
            <div className="mt-3 p-3 bg-gray-800/80 border border-gray-700 rounded-lg text-sm text-gray-200 animate-in fade-in">
              {commandResponse}
            </div>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <MetricCard icon={<Activity className="text-indigo-400" />} label="Order Lines Monitored (this shift)" value={metrics.ordersProcessed.toLocaleString()} color="indigo" />
        <MetricCard icon={<TrendingUp className="text-emerald-400" />} label="Estimated Saving (BDT, pilot)" value={metrics.costSaved.toLocaleString()} color="emerald" />
        <MetricCard icon={<Zap className="text-amber-400" />} label="Active Agents (human-supervised)" value={metrics.agentsActive} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <TrendingUp size={20} className="text-indigo-400" />
              Fabric Price Forecast (sample index, BDT/meter)
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                  <XAxis dataKey="time" stroke="#9CA3AF" tick={{fill: '#9CA3AF'}} />
                  <YAxis stroke="#9CA3AF" tick={{fill: '#9CA3AF'}} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#F3F4F6' }}
                    itemStyle={{ color: '#818CF8' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke="#818CF8"
                    strokeWidth={3}
                    dot={{ fill: '#818CF8', strokeWidth: 2 }}
                    activeDot={{ r: 8 }}
                    animationDuration={300}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <Factory size={20} className="text-cyan-400" />
              Factory Digital Twin
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {digitalTwin.map((line) => (
                <div key={line.id} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                  <div className="flex justify-between items-start mb-3">
                    <span className="font-semibold text-gray-200 text-sm">{line.name}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      line.status === 'Running' ? 'bg-emerald-500/20 text-emerald-400' :
                      line.status === 'Halted' ? 'bg-rose-500/20 text-rose-400' :
                      line.status === 'Maintenance' ? 'bg-amber-500/20 text-amber-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {line.status === 'Running' && <Play size={10} className="inline mr-1" />}
                      {line.status === 'Halted' && <Pause size={10} className="inline mr-1" />}
                      {line.status}
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-gray-500">Efficiency</span><span className="text-gray-300">{line.efficiency}%</span></div>
                    <div className="flex justify-between"><ThermometerSun size={12} className="inline text-rose-400" /> <span className="text-gray-500">Temp</span><span className="text-gray-300">{line.temp}°C</span></div>
                    <div className="flex justify-between"><Wind size={12} className="inline text-amber-400" /> <span className="text-gray-500">Vibration</span><span className="text-gray-300">{line.vibration}</span></div>
                    <div className="flex justify-between"><Gauge size={12} className="inline text-cyan-400" /> <span className="text-gray-500">Speed</span><span className="text-gray-300">{line.speed}</span></div>
                    <div className="flex justify-between"><Percent size={12} className="inline text-rose-400" /> <span className="text-gray-500">Error Rate</span><span className="text-gray-300">{line.error_rate}%</span></div>
                    <div className="flex gap-2 mt-3">
                      {line.status === 'Running' ? (
                        <button
                          onClick={() => sendCommand(`halt line ${line.id}`)}
                          disabled={commandLoading}
                          className="flex-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 py-1.5 rounded text-xs font-medium transition-colors flex items-center justify-center gap-1"
                        >
                          <Pause size={12} /> Halt
                        </button>
                      ) : (
                        <button
                          onClick={() => sendCommand(`start line ${line.id}`)}
                          disabled={commandLoading}
                          className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 py-1.5 rounded text-xs font-medium transition-colors flex items-center justify-center gap-1"
                        >
                          <Play size={12} /> Start
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <Blocks size={20} className="text-purple-400" />
              Blockchain Ledger
            </h2>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {blockchain.map((block) => (
                <div key={block.index} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-xs text-gray-500">#{block.index}</span>
                      <span className="font-semibold text-gray-200 ml-2">{block.event}</span>
                    </div>
                    <span className="text-xs text-gray-500">{block.timestamp}</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{block.details}</p>
                  <div className="flex gap-4 mt-2 text-xs">
                    <div><span className="text-gray-500">Hash:</span> <span className="font-mono text-gray-400">{block.hash}</span></div>
                    <div><span className="text-gray-500">Prev:</span> <span className="font-mono text-gray-500 truncate max-w-[120px]">{block.prev_hash}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <Brain size={20} className="text-violet-400" />
              RL Policy Optimization
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <MetricCard icon={<Zap className="text-amber-400" />} label="Efficiency Gain" value={`${rlOptimization.efficiency_gain}%`} color="amber" />
              <MetricCard icon={<TrendingUp className="text-emerald-400" />} label="Latest Reward" value={rlOptimization.reward_history.length > 0 ? rlOptimization.reward_history[rlOptimization.reward_history.length - 1] : '-'} color="emerald" />
              <MetricCard icon={<Activity className="text-indigo-400" />} label="Total Episodes" value={rlOptimization.reward_history.length} color="indigo" />
              <MetricCard icon={<Brain className="text-violet-400" />} label="Avg Reward" value={rlOptimization.reward_history.length > 0 ? (rlOptimization.reward_history.reduce((a, b) => a + b, 0) / rlOptimization.reward_history.length).toFixed(1) : '-'} color="indigo" />
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
              <h3 className="text-sm font-medium text-gray-400 mb-2">Optimal Action</h3>
              <p className="text-gray-200">{rlOptimization.optimal_action}</p>
            </div>
            <div className="mt-4 h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rlOptimization.reward_history.map((r, i) => ({ episode: i + 1, reward: r }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                  <XAxis dataKey="episode" stroke="#9CA3AF" tick={{fill: '#9CA3AF'}} />
                  <YAxis stroke="#9CA3AF" tick={{fill: '#9CA3AF'}} />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#F3F4F6' }} />
                  <Line type="monotone" dataKey="reward" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: '#8B5CF6', strokeWidth: 1, r: 3 }} animationDuration={300} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <button
              onClick={() => sendCommand('optimize')}
              disabled={commandLoading}
              className="mt-4 w-full bg-violet-500/20 hover:bg-violet-500/30 text-violet-400 border border-violet-500/30 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Brain size={16} /> Run RL Optimization
            </button>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <Activity size={20} className="text-rose-400" />
              Live Agent Activities
            </h2>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <div className="text-gray-500 animate-pulse text-center py-8">Awaiting AI telemetry...</div>
              ) : (
                activities.map((activity) => (
                  <ActivityItem key={activity.id} activity={activity} />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-gradient-to-b from-gray-900 to-gray-900/50 rounded-xl p-6 border border-rose-500/20 shadow-[0_0_15px_rgba(225,29,72,0.05)]">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-rose-100">
              <ShieldAlert size={20} className="text-rose-400" />
              Action Center
            </h2>
            <p className="text-xs text-gray-400 mb-4">Rule: any action costing over BDT 50,000, stopping a line, or quarantining fabric needs human approval.</p>
            <div className="space-y-4">
              {approvals.length === 0 ? (
                <div className="text-gray-500 text-sm text-center py-4 bg-gray-900/50 rounded-lg border border-gray-800">No pending approvals. Agents will ask here before any risky or costly action.</div>
              ) : (
                approvals.map((approval) => (
                  <div key={approval.id} className="bg-gray-800/80 rounded-lg p-4 border border-rose-500/30 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold px-2 py-1 bg-rose-500/20 text-rose-300 rounded uppercase tracking-wider">{approval.impact} Impact</span>
                      <span className="text-xs text-gray-400">{approval.agent}</span>
                    </div>
                    <h3 className="font-semibold text-gray-200 mb-1">{approval.title}</h3>
                    <p className="text-sm text-gray-400 mb-4">{approval.description}</p>
                    <div className="flex gap-2">
                      <button onClick={() => handleApprove(approval.id)} className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 py-2 rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-1">
                        <Check size={16} /> Approve
                      </button>
                      <button onClick={() => handleReject(approval.id)} className="flex-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 py-2 rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-1">
                        <X size={16} /> Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <Cpu size={20} className="text-cyan-400" />
              Agent System Health
            </h2>
            <div className="space-y-4">
              {agentsHealth.length === 0 ? (
                <div className="text-gray-500 animate-pulse text-center py-4">Connecting to agents...</div>
              ) : (
                agentsHealth.map((agent, i) => (
                  <div key={i} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-gray-300 text-sm">{agent.name}</span>
                      <span className="text-xs text-emerald-400 flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                        {agent.status}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Compute Load</span>
                          <span>{agent.cpu}%</span>
                        </div>
                        <div className="w-full bg-gray-900 rounded-full h-1.5">
                          <div className="bg-cyan-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${agent.cpu}%` }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Decision Confidence</span>
                          <span>{agent.confidence}%</span>
                        </div>
                        <div className="w-full bg-gray-900 rounded-full h-1.5">
                          <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${agent.confidence}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <Leaf size={20} className="text-emerald-400" />
              Carbon Footprint
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <MetricCard icon={<Leaf className="text-emerald-400" />} label="CO2 Today (kg, estimated)" value={carbon.total_co2.toLocaleString()} color="emerald" />
                <MetricCard icon={<TrendingUp className="text-cyan-400" />} label="Reduction Rate" value={`${carbon.reduction_rate}%`} color="emerald" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Energy Mix</span>
                  <span className="text-gray-400">Intensity: {carbon.intensity} kg/garment</span>
                </div>
                {carbon.energy_mix && Object.entries(carbon.energy_mix).map(([source, pct]) => (
                  <div key={source} className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 w-16 capitalize">{source}</span>
                    <div className="flex-1 bg-gray-900 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${source === 'solar' ? 'bg-emerald-400' : 'bg-amber-400'}`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-300 w-12">{pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <Wrench size={20} className="text-amber-400" />
              Predictive Maintenance
            </h2>
            <div className="space-y-4">
              {predictiveMaintenance.length === 0 ? (
                <div className="text-gray-400 text-sm text-center py-6">All systems nominal. No maintenance alerts.</div>
              ) : (
                predictiveMaintenance.map((item, i) => (
                  <div key={i} className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold text-amber-300">Line {item.line_id}</span>
                      <span className="text-xs text-gray-500">RUL: {item.rul} hours</span>
                    </div>
                    <p className="text-sm text-gray-300 mb-2">{item.anomaly}</p>
                    <div className="flex items-center gap-2 text-xs text-amber-300 mb-3">
                      <Wrench size={12} />
                      <span>{item.recommended}</span>
                    </div>
                    <button
                      onClick={() => sendCommand('schedule maintenance')}
                      disabled={commandLoading}
                      className="w-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 py-1.5 rounded text-xs font-medium transition-colors flex items-center justify-center gap-1"
                    >
                      <Wrench size={12} /> Run Maintenance
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <FileText size={20} className="text-purple-400" />
              Smart Contracts
            </h2>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {smartContracts.map((contract) => (
                <div key={contract.id} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-mono text-xs text-gray-500">{contract.id}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      contract.status.includes('Released') ? 'bg-emerald-500/20 text-emerald-400' :
                      contract.status.includes('Pending') ? 'bg-amber-500/20 text-amber-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {contract.status.includes('Released') ? 'Completed' : contract.status.includes('Pending') ? 'Pending' : contract.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300 mb-1">Party: <span className="text-gray-400">{contract.party}</span></p>
                   <p className="text-xs text-gray-500">Terms: {contract.terms}</p>
                   <p className="text-xs text-gray-500">Payout: {contract.payout}</p>
                   {!contract.status.includes('Released') && (
                     <button
                       onClick={() => sendCommand('trigger smart contract')}
                       disabled={commandLoading}
                       className="mt-2 w-full bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 border border-purple-500/30 py-1.5 rounded text-xs font-medium transition-colors flex items-center justify-center gap-1"
                     >
                       <FileText size={12} /> Execute
                     </button>
                   )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <Network size={20} className="text-cyan-400" />
              Federated Learning
            </h2>
            <div className="space-y-3">
              {federatedLearning.map((node, i) => (
                <div key={i} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-300 text-sm">{node.node}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      node.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {node.status}
                    </span>
                  </div>
                   <div className="flex items-center gap-3 text-xs">
                     <span className={`w-2 h-2 rounded-full ${node.weights_sent ? 'bg-emerald-400' : 'bg-gray-500'}`}></span>
                     <span className="text-gray-500">Weights: {node.weights_sent ? 'Sent' : 'Pending'}</span>
                     <span className="text-gray-500">Accuracy: {node.local_accuracy}%</span>
                   </div>
                   <button
                     onClick={() => sendCommand('sync federated learning')}
                     disabled={commandLoading}
                     className="mt-2 w-full bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30 py-1.5 rounded text-xs font-medium transition-colors flex items-center justify-center gap-1"
                   >
                     <Network size={12} /> Sync Weights
                   </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-800 backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <Handshake size={20} className="text-rose-400" />
              Supply Negotiation
            </h2>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50 mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-gray-200">{negotiation.item}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  negotiation.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-400' :
                  negotiation.status === 'Negotiating' ? 'bg-amber-500/20 text-amber-400' :
                  'bg-gray-500/20 text-gray-400'
                }`}>
                  {negotiation.status}
                </span>
              </div>
              <div className="text-2xl font-bold text-rose-400 mb-2">{negotiation.current_bid} BDT/meter</div>
              {negotiation.status !== 'Completed' && (
                <button
                  onClick={() => sendCommand('negotiate cotton')}
                  disabled={commandLoading}
                  className="w-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 py-1.5 rounded text-xs font-medium transition-colors flex items-center justify-center gap-1 mb-2"
                >
                  <Handshake size={12} /> {negotiation.status === 'Negotiating' ? 'Continue Negotiation' : 'Start Negotiation'}
                </button>
              )}
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {negotiation.logs.map((log, i) => (
                <div key={i} className="text-xs text-gray-400 bg-gray-800/30 px-3 py-2 rounded border-l-2 border-gray-700">
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, color }) {
  const colorStyles = {
    indigo: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
    emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    amber: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    cyan: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400',
    violet: 'bg-violet-500/10 border-violet-500/20 text-violet-400',
    purple: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
    rose: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
  };

  return (
    <div className={`p-6 rounded-xl border ${colorStyles[color]} backdrop-blur-sm transform transition-transform duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-${color}-500/5`}>
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-gray-900/50 rounded-lg">
          {icon}
        </div>
        <span className="text-sm font-medium text-gray-400">{label}</span>
      </div>
      <div className="text-3xl font-bold text-gray-100">{value}</div>
    </div>
  );
}

function ActivityItem({ activity }) {
  const styles = {
    success: { icon: <CheckCircle size={18} className="text-emerald-400" />, border: 'border-emerald-500/20', bg: 'bg-emerald-500/5' },
    warning: { icon: <AlertCircle size={18} className="text-amber-400" />, border: 'border-amber-500/20', bg: 'bg-amber-500/5' },
    alert: { icon: <AlertCircle size={18} className="text-rose-400" />, border: 'border-rose-500/20', bg: 'bg-rose-500/5' }
  };

  const style = styles[activity.type] || styles.success;

  return (
    <div className={`p-4 rounded-lg flex items-start gap-4 border ${style.border} ${style.bg} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
      <div className="mt-1 bg-gray-900/50 p-1.5 rounded-full">
        {style.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start gap-2 mb-1">
          <div className="font-semibold text-gray-200 truncate">{activity.agent}</div>
          <div className="text-xs text-gray-500 whitespace-nowrap pt-1">{activity.time}</div>
        </div>
        <div className="text-gray-300 text-sm leading-relaxed">{activity.action}</div>
        <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-gray-400 bg-gray-900/80 px-2.5 py-1.5 rounded-md border border-gray-800">
          <span className="font-semibold text-gray-500 uppercase tracking-wider text-[10px]">Reason:</span>
          <span className="truncate">{activity.reason}</span>
        </div>
      </div>
    </div>
  );
}
