
import { UserActivity, PredictionResult, ModelMetrics } from '../types';

/**
 * Logistic Regression Weights (Simplified for demonstration)
 * b + w1*daysSinceLastVisit + w2*totalVisits + w3*avgSessionDuration + w4*contentConsumed
 */
const WEIGHTS = {
  bias: -1.5,
  daysSinceLastVisit: 0.15, // Positive: more days = higher churn prob
  totalVisits: -0.05,       // Negative: more visits = lower churn prob
  avgSessionDuration: -0.08, // Negative: longer engagement = lower churn prob
  contentConsumed: -0.01,    // Negative: more content = lower churn prob
};

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export const predictChurn = (user: UserActivity, threshold: number = 0.5): PredictionResult => {
  const z = 
    WEIGHTS.bias +
    (WEIGHTS.daysSinceLastVisit * user.daysSinceLastVisit) +
    (WEIGHTS.totalVisits * user.totalVisits) +
    (WEIGHTS.avgSessionDuration * user.avgSessionDuration) +
    (WEIGHTS.contentConsumed * user.contentConsumed);

  const probability = sigmoid(z);

  const contributingFactors = [
    { factor: 'Recency', impact: WEIGHTS.daysSinceLastVisit * user.daysSinceLastVisit },
    { factor: 'Visit Frequency', impact: WEIGHTS.totalVisits * user.totalVisits },
    { factor: 'Session Depth', impact: WEIGHTS.avgSessionDuration * user.avgSessionDuration },
    { factor: 'Content Volume', impact: WEIGHTS.contentConsumed * user.contentConsumed }
  ].sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

  return {
    userId: user.id,
    churnProbability: probability,
    isChurnRisk: probability >= threshold,
    contributingFactors
  };
};

export const calculateMetrics = (users: UserActivity[], threshold: number): ModelMetrics => {
  // To simulate metrics, we need "Ground Truth"
  // For this mock, assume users with > 30 days since last visit ARE actually churned.
  let tp = 0, fp = 0, fn = 0, tn = 0;

  users.forEach(user => {
    const prediction = predictChurn(user, threshold);
    const actualChurn = user.daysSinceLastVisit > 30;

    if (prediction.isChurnRisk && actualChurn) tp++;
    if (prediction.isChurnRisk && !actualChurn) fp++;
    if (!prediction.isChurnRisk && actualChurn) fn++;
    if (!prediction.isChurnRisk && !actualChurn) tn++;
  });

  const precision = tp / (tp + fp) || 0;
  const recall = tp / (tp + fn) || 0;
  const accuracy = (tp + tn) / users.length;
  const f1Score = 2 * (precision * recall) / (precision + recall) || 0;

  return { precision, recall, accuracy, f1Score };
};
