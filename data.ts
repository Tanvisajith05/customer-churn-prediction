
import { UserActivity, UserEvent, HistoricalFactorPoint } from './types';

const generateEvents = (userId: string, tier: string, daysSinceLastVisit: number): UserEvent[] => {
  const events: UserEvent[] = [];
  if (daysSinceLastVisit < 10) {
    events.push({ id: `e-${userId}-1`, date: '2023-10-25', type: 'visit', label: 'Recent Visit', description: 'User engaged with dashboard content' });
  }
  if (tier !== 'Free') {
    events.push({ id: `e-${userId}-2`, date: '2023-10-01', type: 'subscription', label: 'Tier Active', description: `${tier} subscription renewed successfully` });
  }
  return events;
};

const firstNames = [
  'Arjun', 'Priya', 'Rohan', 'Ananya', 'Kabir', 'Ishani', 'Siddharth', 'Meera', 'Vihaan', 'Aditi',
  'Alex', 'Sarah', 'Jordan', 'Elena', 'Marcus', 'Lily', 'David', 'Sasha', 'Kevin', 'Maria',
  'Vikram', 'Zoe', 'Ishaan', 'Jessica', 'Robert', 'Lisa', 'Aarav', 'Anna', 'James', 'Mia'
];
const lastNames = [
  'Sharma', 'Gupta', 'Malhotra', 'Iyer', 'Reddy', 'Khan', 'Verma', 'Joshi', 'Nair', 'Kapur',
  'Rivera', 'Chen', 'Smith', 'Rodriguez', 'Thorne', 'Wang', 'Miller', 'Grey', 'Park', 'Garcia'
];
const tiers: ('Free' | 'Pro' | 'Enterprise')[] = ['Free', 'Pro', 'Enterprise'] as const;

export const generateMockUsers = (): UserActivity[] => {
  // Changed length from 50 to 20
  return Array.from({ length: 20 }).map((_, idx) => {
    const id = (idx + 1).toString();
    const firstName = firstNames[idx % firstNames.length];
    const lastName = lastNames[idx % lastNames.length];
    const tier = tiers[idx % 3];
    
    const group = Math.random();
    let daysSinceLastVisit, totalVisits, avgSessionDuration, contentConsumed;
    
    if (group < 0.2) { 
      daysSinceLastVisit = 30 + Math.floor(Math.random() * 20);
      totalVisits = 1 + Math.floor(Math.random() * 5);
      avgSessionDuration = 1 + Math.floor(Math.random() * 3);
      contentConsumed = 1 + Math.floor(Math.random() * 10);
    } else if (group < 0.7) { 
      daysSinceLastVisit = 15 + Math.floor(Math.random() * 12);
      totalVisits = 10 + Math.floor(Math.random() * 20);
      avgSessionDuration = 4 + Math.floor(Math.random() * 6);
      contentConsumed = 15 + Math.floor(Math.random() * 30);
    } else { 
      daysSinceLastVisit = 0 + Math.floor(Math.random() * 7);
      totalVisits = 60 + Math.floor(Math.random() * 80);
      avgSessionDuration = 25 + Math.floor(Math.random() * 35);
      contentConsumed = 150 + Math.floor(Math.random() * 200);
    }

    return {
      id,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      daysSinceLastVisit,
      totalVisits,
      avgSessionDuration,
      contentConsumed,
      subscriptionTier: tier,
      lastActivityDate: new Date().toISOString().split('T')[0],
      events: generateEvents(id, tier, daysSinceLastVisit)
    };
  });
};

export const MOCK_USERS: UserActivity[] = generateMockUsers();

export const MOCK_QUARTERLY_TREND: HistoricalFactorPoint[] = [
  { week: 'W1', recency: 45, frequency: 32, engagement: 20, content: 15 },
  { week: 'W2', recency: 48, frequency: 30, engagement: 22, content: 16 },
  { week: 'W3', recency: 52, frequency: 28, engagement: 21, content: 18 },
  { week: 'W4', recency: 55, frequency: 25, engagement: 25, content: 20 },
  { week: 'W5', recency: 50, frequency: 22, engagement: 28, content: 22 },
  { week: 'W6', recency: 48, frequency: 20, engagement: 30, content: 25 },
  { week: 'W7', recency: 58, frequency: 18, engagement: 32, content: 28 },
  { week: 'W8', recency: 62, frequency: 15, engagement: 35, content: 30 },
  { week: 'W9', recency: 65, frequency: 12, engagement: 38, content: 32 },
  { week: 'W10', recency: 70, frequency: 10, engagement: 40, content: 35 },
  { week: 'W11', recency: 72, frequency: 11, engagement: 42, content: 38 },
  { week: 'W12', recency: 75, frequency: 12, engagement: 45, content: 40 },
];
