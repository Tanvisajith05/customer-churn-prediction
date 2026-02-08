
export interface UserEvent {
  id: string;
  date: string;
  type: 'visit' | 'milestone' | 'subscription' | 'engagement';
  label: string;
  description: string;
}

export interface UserActivity {
  id: string;
  name: string;
  email: string;
  daysSinceLastVisit: number; // Recency
  totalVisits: number;        // Frequency
  avgSessionDuration: number; // Engagement
  contentConsumed: number;    // Engagement
  subscriptionTier: 'Free' | 'Pro' | 'Enterprise';
  lastActivityDate: string;
  events?: UserEvent[];
}

export interface PredictionResult {
  userId: string;
  churnProbability: number;
  isChurnRisk: boolean;
  contributingFactors: {
    factor: string;
    impact: number; // positive means increases churn risk
  }[];
}

export interface ModelMetrics {
  precision: number;
  recall: number;
  f1Score: number;
  accuracy: number;
}

export interface HistoricalFactorPoint {
  week: string;
  recency: number;
  frequency: number;
  engagement: number;
  content: number;
}
