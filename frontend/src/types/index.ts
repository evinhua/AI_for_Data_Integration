export interface Tower {
  tower_id: string;
  location: string;
  status: 'Active' | 'Degraded' | 'Critical';
  failureRate: number;
  coordinates: [number, number];
}

export interface Anomaly {
  tower_id: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  affectedCustomers: number;
  failedCalls: number;
  aiInsight: string;
  resolution: string;
}

export interface Customer {
  customer_id: string;
  name: string;
  service_plan: string;
  location: string;
  affected: boolean;
}

export interface CallRecord {
  call_id: string;
  customer_id: string;
  tower_id: string;
  timestamp: string;
  status: 'Success' | 'Failed';
  duration: number;
}
