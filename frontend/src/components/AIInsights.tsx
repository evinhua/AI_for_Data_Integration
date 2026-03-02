import { Sparkles, MessageSquare, Send } from 'lucide-react';
import { useState } from 'react';

interface Props {
  insights: Array<{
    type: 'analysis' | 'notification' | 'alert';
    content: string;
    timestamp: string;
  }>;
  onSendMessage: (message: string) => void;
}

export default function AIInsights({ insights, onSendMessage }: Props) {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message);
      setMessage('');
    }
  };

  return (
    <div className="bg-gray-900 rounded-lg p-4 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-6 h-6 text-purple-400" />
        <h2 className="text-xl font-bold text-white">AI Assistant</h2>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 mb-4">
        {insights.map((insight, idx) => (
          <div
            key={idx}
            className={`rounded-lg p-3 ${
              insight.type === 'alert' ? 'bg-red-900/30 border border-red-500/50' :
              insight.type === 'notification' ? 'bg-blue-900/30 border border-blue-500/50' :
              'bg-purple-900/30 border border-purple-500/50'
            }`}
          >
            <div className="flex items-start gap-2">
              <MessageSquare className="w-4 h-4 mt-1 text-gray-400" />
              <div className="flex-1">
                <p className="text-sm text-gray-200">{insight.content}</p>
                <span className="text-xs text-gray-500 mt-1 block">
                  {new Date(insight.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask AI about network status..."
          className="flex-1 bg-gray-800 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <button
          onClick={handleSend}
          className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-4 py-2 transition"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
