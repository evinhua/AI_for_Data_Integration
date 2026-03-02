import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { Anomaly } from '../types';

interface Props {
  anomalies: Anomaly[];
}

export default function AnomalyFeed({ anomalies }: Props) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-blue-500';
    }
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === 'critical' || severity === 'high') {
      return <XCircle className="w-5 h-5" />;
    }
    return <AlertTriangle className="w-5 h-5" />;
  };

  return (
    <div className="bg-gray-900 rounded-lg p-4 h-full overflow-hidden flex flex-col">
      <h2 className="text-xl font-bold text-white mb-4">Live Anomaly Feed</h2>
      <div className="space-y-3 overflow-y-auto flex-1">
        {anomalies.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <CheckCircle className="w-12 h-12 mb-2" />
            <p>No anomalies detected</p>
          </div>
        ) : (
          anomalies.map((anomaly, idx) => (
            <div
              key={idx}
              className="bg-gray-800 rounded-lg p-4 border-l-4 hover:bg-gray-750 transition"
              style={{ borderColor: getSeverityColor(anomaly.severity).replace('bg-', '#') }}
            >
              <div className="flex items-start gap-3">
                <div className={`${getSeverityColor(anomaly.severity)} p-2 rounded`}>
                  {getSeverityIcon(anomaly.severity)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-white">{anomaly.tower_id}</h3>
                    <span className="text-xs text-gray-400">
                      {new Date(anomaly.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                    <div>
                      <span className="text-gray-400">Affected:</span>
                      <span className="text-white ml-2">{anomaly.affectedCustomers} customers</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Failed Calls:</span>
                      <span className="text-white ml-2">{anomaly.failedCalls}</span>
                    </div>
                  </div>
                  <div className="bg-gray-900 rounded p-2 text-sm text-gray-300 mb-2">
                    <strong className="text-blue-400">AI Insight:</strong> {anomaly.aiInsight}
                  </div>
                  {anomaly.resolution && (
                    <div className="text-xs text-green-400">
                      ✓ {anomaly.resolution}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
