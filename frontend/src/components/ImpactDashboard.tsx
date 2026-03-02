import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, PhoneOff, TrendingUp } from 'lucide-react';

interface Props {
  data: {
    totalCustomers: number;
    affectedCustomers: number;
    failedCalls: number;
    successRate: number;
    hourlyData: Array<{ hour: string; failed: number; success: number }>;
  };
}

export default function ImpactDashboard({ data }: Props) {
  return (
    <div className="bg-gray-900 rounded-lg p-4">
      <h2 className="text-xl font-bold text-white mb-4">Impact Analysis</h2>
      
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-3 rounded-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Affected Customers</p>
              <p className="text-2xl font-bold text-white">{data.affectedCustomers}</p>
              <p className="text-xs text-gray-500">of {data.totalCustomers} total</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="bg-red-500 p-3 rounded-lg">
              <PhoneOff className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Failed Calls</p>
              <p className="text-2xl font-bold text-white">{data.failedCalls}</p>
              <p className="text-xs text-red-400">Last 24 hours</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="bg-green-500 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Success Rate</p>
              <p className="text-2xl font-bold text-white">{data.successRate}%</p>
              <p className="text-xs text-green-400">Network-wide</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg p-4">
        <h3 className="text-white font-semibold mb-4">Call Status (24h)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data.hourlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="hour" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
              labelStyle={{ color: '#fff' }}
            />
            <Bar dataKey="success" fill="#10b981" />
            <Bar dataKey="failed" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
