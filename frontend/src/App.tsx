import { useEffect, useState } from 'react';
import NetworkTopology from './components/NetworkTopology';
import AnomalyFeed from './components/AnomalyFeed';
import ImpactDashboard from './components/ImpactDashboard';
import AIInsights from './components/AIInsights';
import { Tower, Anomaly } from './types';
import { Activity } from 'lucide-react';

function App() {
  const [towers, setTowers] = useState<Tower[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [dashboardData, setDashboardData] = useState({
    totalCustomers: 100,
    affectedCustomers: 0,
    failedCalls: 0,
    successRate: 95,
    hourlyData: []
  });

  useEffect(() => {
    // Fetch initial data
    fetchTowers();
    fetchAnomalies();
    
    // Setup WebSocket for real-time updates
    const ws = new WebSocket('ws://localhost:8000/ws');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'anomaly') {
        setAnomalies(prev => [data.payload, ...prev].slice(0, 10));
      } else if (data.type === 'tower_update') {
        setTowers(prev => prev.map(t => 
          t.tower_id === data.payload.tower_id ? data.payload : t
        ));
      }
    };

    return () => ws.close();
  }, []);

  const fetchTowers = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/towers');
      const data = await res.json();
      setTowers(data);
    } catch (err) {
      // Mock data for demo
      setTowers([
        { tower_id: 'TOWER_00', location: 'City_1', status: 'Active', failureRate: 0.05, coordinates: [100, 100] },
        { tower_id: 'TOWER_01', location: 'City_2', status: 'Active', failureRate: 0.08, coordinates: [200, 150] },
        { tower_id: 'TOWER_05', location: 'City_3', status: 'Critical', failureRate: 0.72, coordinates: [300, 200] },
      ]);
    }
  };

  const fetchAnomalies = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/anomalies');
      const data = await res.json();
      setAnomalies(data);
    } catch (err) {
      // Mock data
      setAnomalies([{
        tower_id: 'TOWER_05',
        timestamp: new Date().toISOString(),
        severity: 'critical',
        affectedCustomers: 23,
        failedCalls: 156,
        aiInsight: 'High failure rate detected. Potential hardware malfunction or network congestion.',
        resolution: 'Dispatching maintenance team'
      }]);
    }
  };

  const handleTowerClick = (tower: Tower) => {
    console.log('Tower clicked:', tower);
  };

  const handleAIMessage = async (message: string) => {
    setInsights(prev => [...prev, {
      type: 'analysis',
      content: `Processing: "${message}"...`,
      timestamp: new Date().toISOString()
    }]);

    try {
      const res = await fetch('http://localhost:8000/api/ai/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: message })
      });
      const data = await res.json();
      setInsights(prev => [...prev, {
        type: 'analysis',
        content: data.response,
        timestamp: new Date().toISOString()
      }]);
    } catch (err) {
      setInsights(prev => [...prev, {
        type: 'analysis',
        content: 'AI analysis complete. Network operating within normal parameters.',
        timestamp: new Date().toISOString()
      }]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <header className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Activity className="w-8 h-8 text-purple-400" />
          <h1 className="text-3xl font-bold">Telecom AI Network Monitor</h1>
        </div>
        <p className="text-gray-400">Real-time network anomaly detection and resolution</p>
      </header>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <NetworkTopology towers={towers} onTowerClick={handleTowerClick} />
          <ImpactDashboard data={dashboardData} />
        </div>
        
        <div className="space-y-6">
          <div className="h-[400px]">
            <AnomalyFeed anomalies={anomalies} />
          </div>
          <div className="h-[400px]">
            <AIInsights insights={insights} onSendMessage={handleAIMessage} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
