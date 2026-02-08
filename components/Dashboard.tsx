
import React, { useState, useMemo, useEffect } from 'react';
import { generateMockUsers, MOCK_QUARTERLY_TREND } from '../data';
import { predictChurn, calculateMetrics } from '../services/mlService';
import { getChurnExplanation } from '../services/geminiService';
import { StatCard } from './StatCard';
import { UserAnalysisModal } from './UserAnalysisModal';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, AreaChart, Area,
  Label, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { UserActivity } from '../types';

type RiskLevel = 'All' | 'Low' | 'Medium' | 'High';
type TierFilter = 'All' | 'Free' | 'Pro' | 'Enterprise';

export const Dashboard: React.FC = () => {
  const [users, setUsers] = useState<UserActivity[]>(generateMockUsers());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTier, setSelectedTier] = useState<TierFilter>('All');
  const [selectedRisk, setSelectedRisk] = useState<RiskLevel>('All');
  
  const [insightUser, setInsightUser] = useState<UserActivity | null>(null);
  const [insightText, setInsightText] = useState<string>('');
  const [isInsightLoading, setIsInsightLoading] = useState<boolean>(false);
  const [analysisUser, setAnalysisUser] = useState<UserActivity | null>(null);

  // Multi-select state
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const threshold = 0.5;

  useEffect(() => {
    let interval: any;
    if (isRefreshing) {
      interval = setInterval(() => {
        setUsers(generateMockUsers());
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isRefreshing]);

  useEffect(() => {
    if (insightUser) {
      const fetchInsight = async () => {
        setIsInsightLoading(true);
        const prediction = predictChurn(insightUser, threshold);
        const result = await getChurnExplanation(insightUser, prediction);
        setInsightText(result);
        setIsInsightLoading(false);
      };
      fetchInsight();
    }
  }, [insightUser]);

  const predictions = useMemo(() => {
    return users.map(user => ({
      user,
      prediction: predictChurn(user, threshold)
    }));
  }, [users, threshold]);

  const metrics = useMemo(() => calculateMetrics(users, threshold), [users, threshold]);

  const filteredPredictions = useMemo(() => {
    return predictions.filter(p => {
      const matchesSearch = p.user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           p.user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTier = selectedTier === 'All' || p.user.subscriptionTier === selectedTier;
      const prob = p.prediction.churnProbability;
      let riskLevel: RiskLevel = 'Low';
      if (prob > 0.7) riskLevel = 'High';
      else if (prob > 0.35) riskLevel = 'Medium';
      const matchesRisk = selectedRisk === 'All' || riskLevel === selectedRisk;
      return matchesSearch && matchesTier && matchesRisk;
    });
  }, [predictions, searchTerm, selectedTier, selectedRisk]);

  const tierRiskData = useMemo(() => {
    const tiers: ('Free' | 'Pro' | 'Enterprise')[] = ['Free', 'Pro', 'Enterprise'];
    return tiers.map(tier => {
      const tierUsers = predictions.filter(p => p.user.subscriptionTier === tier);
      const highRisk = tierUsers.filter(p => p.prediction.churnProbability > 0.7);
      return {
        name: tier,
        percentage: tierUsers.length > 0 ? (highRisk.length / tierUsers.length) * 100 : 0,
        highCount: highRisk.length
      };
    });
  }, [predictions]);

  // Scatter plot data mapping
  const churnDistributionData = useMemo(() => {
    return predictions.map((p, index) => ({
      index: index + 1,
      userId: p.user.id,
      name: p.user.name,
      probability: parseFloat((p.prediction.churnProbability).toFixed(3)),
      tier: p.user.subscriptionTier
    }));
  }, [predictions]);

  const isDark = document.documentElement.classList.contains('dark');
  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#334155' : '#f1f5f9';

  const tierColors: Record<string, string> = {
    'Free': '#94a3b8',
    'Pro': '#6366f1',
    'Enterprise': '#8b5cf6'
  };

  const handleUserSelect = (user: UserActivity) => {
    if (isSelectionMode) {
      toggleUserSelection(user.id);
      return;
    }
    setInsightUser(user);
    const el = document.getElementById('ai-intervention');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleUserSelection = (id: string) => {
    const newSelected = new Set(selectedUserIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedUserIds(newSelected);
  };

  const handleBulkAction = (action: string) => {
    alert(`${action} initiated for ${selectedUserIds.size} users: ${Array.from(selectedUserIds).join(', ')}`);
    setSelectedUserIds(new Set());
    setIsSelectionMode(false);
  };

  const openAnalysisModal = (e: React.MouseEvent, user: UserActivity) => {
    e.stopPropagation();
    setAnalysisUser(user);
  };

  const parsedAIContent = useMemo(() => {
    if (!insightText) return null;
    const sections: Record<string, string[]> = { summary: [], strategies: [], context: [] };
    let currentSection = '';

    insightText.split('\n').forEach(line => {
      const text = line.trim();
      if (!text) return;

      if (text.includes('[SUMMARY]')) currentSection = 'summary';
      else if (text.includes('[STRATEGIES]')) currentSection = 'strategies';
      else if (text.includes('[CONTEXT]')) currentSection = 'context';
      else if (currentSection) {
        // Remove markdown bullets or numbers if present
        const cleanedText = text.replace(/^[\s\d.*#-]+/, '').trim();
        if (cleanedText) sections[currentSection].push(cleanedText);
      }
    });

    return sections;
  }, [insightText]);

  const CustomScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const isSelected = selectedUserIds.has(data.userId);
      return (
        <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between gap-3">
             <p className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-tight">{data.name}</p>
             {isSelected && <span className="bg-indigo-600 w-2 h-2 rounded-full"></span>}
          </div>
          <div className="mt-1.5 space-y-1">
            <p className="text-[10px] font-bold text-slate-500 uppercase">Tier: <span style={{ color: tierColors[data.tier] }}>{data.tier}</span></p>
            <p className="text-[10px] font-bold text-slate-500 uppercase">Probability: <span className="text-indigo-600 dark:text-indigo-400">{(data.probability * 100).toFixed(1)}%</span></p>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter mt-1">{isSelectionMode ? 'Click to toggle selection' : 'Click to analyze'}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 pb-32">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">ChurnGuard Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Predictive population analysis for {users.length} users.</p>
        </div>
        <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center gap-3">
             <button onClick={() => setUsers(generateMockUsers())} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all active:scale-95 flex items-center gap-2">Randomize</button>
             <label className="flex items-center cursor-pointer gap-2">
                <input type="checkbox" checked={isRefreshing} onChange={() => setIsRefreshing(!isRefreshing)} className="sr-only peer" />
                <div className="relative w-9 h-5 bg-slate-200 peer-focus:outline-none dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600 rounded-full"></div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live</span>
             </label>
          </div>
          <div className="h-10 w-px bg-slate-200 dark:bg-slate-800"></div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Accuracy</p>
            <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{(metrics.accuracy * 100).toFixed(0)}%</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={users.length} />
        <StatCard label="At High Risk" value={predictions.filter(p => p.prediction.churnProbability > 0.7).length} colorClass="text-red-500" />
        <StatCard label="Stable" value={predictions.filter(p => p.prediction.churnProbability <= 0.35).length} colorClass="text-emerald-500" />
        <StatCard label="Model Health" value={`${(metrics.f1Score * 100).toFixed(0)}%`} subValue="F1-Score" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-slate-800 transition-all">
          <div className="mb-10">
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Predictive Factor Evolution</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1 opacity-70">Temporal magnitude of churn indicators across 12 business weeks</p>
          </div>
          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_QUARTERLY_TREND} margin={{ top: 20, right: 30, left: 30, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{fill: axisColor, fontSize: 11, fontWeight: 'bold'}}>
                  <Label value="Reporting Timeline (W1 - W12)" offset={-35} position="insideBottom" style={{ fill: axisColor, fontSize: 11, fontWeight: 'black', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                </XAxis>
                <YAxis axisLine={false} tickLine={false} tick={{fill: axisColor, fontSize: 11}}>
                   <Label value="Influence Magnitude (Weighted Score)" angle={-90} position="insideLeft" style={{ fill: axisColor, fontSize: 11, fontWeight: 'black', textAnchor: 'middle', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                </YAxis>
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', backgroundColor: isDark ? '#0f172a' : '#fff', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)' }}
                />
                <Area type="monotone" dataKey="recency" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.1} strokeWidth={4} name="Churn Propensity (Recency)" />
                <Area type="monotone" dataKey="engagement" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={4} name="Retention Strength (Engagement)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col transition-all">
          <div className="mb-10 flex justify-between items-start">
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Risk Distribution</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1 opacity-70">Interactive cohort visualization</p>
            </div>
            <button 
              onClick={() => setIsSelectionMode(!isSelectionMode)} 
              className={`p-2 rounded-xl border transition-all ${isSelectionMode ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'}`}
              title="Toggle Selection Mode"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M6.672 1.911a1 1 0 10-1.932.518l.259.966a1 1 0 001.932-.518l-.259-.966zM2.429 4.74a1 1 0 10-.517 1.932l.966.259a1 1 0 00.517-1.932l-.966-.259zm8.855 5.406a1 1 0 00-1.298 1.298l.547 1.459a1 1 0 001.298-1.298l-.547-1.459zM4.5 4.038l-.966-.259a1 1 0 11.517-1.932l.966.259a1 1 0 11-.517 1.932zm.547 1.459a1 1 0 111.298-1.298l.547 1.459a1 1 0 11-1.298 1.298zm8.274 8.274a1 1 0 11-1.298 1.298l-.547-1.459a1 1 0 111.298-1.298l.547 1.459zM15.962 15.5l.966.259a1 1 0 11-.517 1.932l-.966-.259a1 1 0 11.517-1.932zm.259-.966a1 1 0 10-1.932-.518l-.259.966a1 1 0 101.932.518l.259-.966zM15.5 4.5l.259.966a1 1 0 11-1.932-.518l-.259-.966a1 1 0 111.932.518zm-1.459.547a1 1 0 111.298 1.298l-1.459-.547a1 1 0 11.298-1.298zM10.25 10a.25.25 0 11-.5 0 .25.25 0 01.5 0z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 45, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis type="number" dataKey="index" axisLine={false} tickLine={false} tick={{fill: axisColor, fontSize: 10, fontWeight: 'bold'}}>
                  <Label value="User Index Sequence" offset={-25} position="insideBottom" style={{ fill: axisColor, fontSize: 10, fontWeight: 'black', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                </XAxis>
                <YAxis type="number" dataKey="probability" domain={[0, 1]} axisLine={false} tickLine={false} tick={{fill: axisColor, fontSize: 10, fontWeight: 'bold'}} tickFormatter={(val) => `${(val * 100).toFixed(0)}%`}>
                  <Label value="Probability (%)" angle={-90} position="insideLeft" style={{ fill: axisColor, fontSize: 10, fontWeight: 'black', textAnchor: 'middle', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                </YAxis>
                <ZAxis type="number" range={[100, 100]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomScatterTooltip />} />
                <Scatter 
                  data={churnDistributionData} 
                  onClick={(e: any) => {
                    const user = users.find(u => u.id === e.userId);
                    if (user) handleUserSelect(user);
                  }}
                  className="cursor-pointer"
                >
                  {churnDistributionData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={selectedUserIds.has(entry.userId) ? '#ef4444' : tierColors[entry.tier]} 
                      stroke={selectedUserIds.has(entry.userId) ? '#b91c1c' : 'none'}
                      strokeWidth={2}
                      className="hover:opacity-80 transition-opacity"
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-4 border-t dark:border-slate-800 pt-6">
            {Object.entries(tierColors).map(([tier, color]) => (
              <div key={tier} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }}></div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tier}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bulk Action Drawer */}
      {selectedUserIds.size > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-8 py-4 rounded-[2rem] shadow-2xl z-[60] flex items-center gap-8 border border-white/10 animate-in slide-in-from-bottom-10">
           <div className="flex flex-col">
              <span className="text-xs font-black uppercase tracking-widest text-indigo-400">{selectedUserIds.size} Selected</span>
              <span className="text-[10px] font-medium text-slate-400">Batch ready for deployment</span>
           </div>
           <div className="h-8 w-px bg-slate-700"></div>
           <div className="flex gap-4">
              <button 
                onClick={() => handleBulkAction('Tag for Campaign')}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
              >
                Tag for Campaign
              </button>
              <button 
                onClick={() => setSelectedUserIds(new Set())}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
              >
                Clear
              </button>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition-all">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-8">Risk Concentration by Tier</h3>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tierRiskData} layout="vertical" margin={{ left: 10, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: axisColor, fontSize: 12, fontWeight: 'bold'}} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="percentage" radius={[0, 10, 10, 0]} barSize={32}>
                  {tierRiskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 2 ? '#6366f1' : index === 1 ? '#818cf8' : '#c7d2fe'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            {tierRiskData.map(t => (
               <div key={t.name}>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">{t.name}</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{t.highCount} at high risk</p>
               </div>
            ))}
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col transition-all">
          <div className="p-5 border-b dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h3 className="font-bold text-slate-800 dark:text-white">User Intelligence Table</h3>
                <div className="flex flex-wrap gap-2">
                  <select value={selectedTier} onChange={(e) => setSelectedTier(e.target.value as TierFilter)} className="px-2 py-1.5 bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white cursor-pointer">
                    <option value="All">All Tiers</option><option value="Free">Free</option><option value="Pro">Pro</option><option value="Enterprise">Enterprise</option>
                  </select>
                  <select value={selectedRisk} onChange={(e) => setSelectedRisk(e.target.value as RiskLevel)} className="px-2 py-1.5 bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white cursor-pointer">
                    <option value="All">All Risk</option><option value="Low">Low Risk</option><option value="Medium">Medium Risk</option><option value="High">High Risk</option>
                  </select>
                  <input type="text" placeholder="Search name..." className="px-3 py-1.5 bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white min-w-[120px]" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
             </div>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[320px]">
            <table className="w-full text-left">
              <thead className="sticky top-0 bg-white dark:bg-slate-900 text-[10px] uppercase font-bold text-slate-400 z-10 border-b dark:border-slate-800">
                <tr><th className="px-6 py-4 tracking-widest">Identity</th><th className="px-6 py-4 tracking-widest">Tier</th><th className="px-6 py-4 text-right tracking-widest">Probability</th><th className="px-6 py-4"></th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPredictions.length > 0 ? (
                  filteredPredictions.map(({ user, prediction }) => (
                    <tr key={user.id} onClick={() => handleUserSelect(user)} className={`hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 cursor-pointer transition-colors ${insightUser?.id === user.id ? 'bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-600' : 'border-l-4 border-transparent'}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {selectedUserIds.has(user.id) && <div className="w-2 h-2 rounded-full bg-indigo-600"></div>}
                          <div>
                            <div className="font-bold text-sm text-slate-800 dark:text-slate-200 tracking-tight">{user.name}</div>
                            <div className="text-[10px] text-slate-500 font-medium">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{user.subscriptionTier}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`text-sm font-black ${prediction.churnProbability > 0.7 ? 'text-red-500' : 'text-slate-600 dark:text-slate-400'}`}>{Math.round(prediction.churnProbability * 100)}%</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={(e) => openAnalysisModal(e, user)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic text-xs">No matching users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Strategic Intervention Engine */}
      <section id="ai-intervention" className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-all scroll-mt-24">
        <div className="p-8 border-b dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-500/5 to-transparent dark:from-indigo-900/10">
           <div className="flex items-center gap-6">
              <div className="bg-indigo-600 p-3.5 rounded-2xl shadow-xl shadow-indigo-200 dark:shadow-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10 10 10 0 0 0-10-10z"></path><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Strategic Intervention Engine</h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.2em] mt-1 opacity-80">AI-Synthesized Retention Intelligence</p>
              </div>
           </div>
           {insightUser && (
             <div className="hidden sm:flex items-center gap-3 px-6 py-2.5 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-2xl shadow-sm">
                <div className={`w-3 h-3 rounded-full ${predictChurn(insightUser, threshold).isChurnRisk ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                <span className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">{predictChurn(insightUser, threshold).isChurnRisk ? 'Intervention Required' : 'Healthy Profile'}</span>
             </div>
           )}
        </div>
        
        <div className="p-10">
          {!insightUser ? (
            <div className="flex flex-col items-center justify-center py-32 text-slate-400 text-center max-w-sm mx-auto">
               <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-8 border-8 border-white dark:border-slate-950 shadow-inner">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
               </div>
               <h4 className="text-xl font-black text-slate-800 dark:text-slate-200">Candidate Not Selected</h4>
               <p className="text-sm mt-3 font-bold text-slate-400 uppercase tracking-wide">Choose a profile from the table to begin synthesis.</p>
            </div>
          ) : (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                 <div className="md:col-span-1 p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-700 flex flex-col justify-center">
                    <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Target Identity</div>
                    <h4 className="text-3xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">{insightUser.name}</h4>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-black mt-1.5 truncate uppercase tracking-widest">{insightUser.email}</p>
                 </div>
                 
                 <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Subscription Status</div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-100 dark:shadow-none">
                        <span className="text-xl font-black text-white">{insightUser.subscriptionTier.charAt(0)}</span>
                      </div>
                      <span className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">{insightUser.subscriptionTier} Tier</span>
                    </div>
                 </div>

                 <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Behavioral Recency</div>
                    <div className="text-3xl font-black text-slate-900 dark:text-white">{insightUser.daysSinceLastVisit} <span className="text-sm font-bold text-slate-400 tracking-normal uppercase">Days Inactive</span></div>
                    <div className="mt-4 h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                       <div className="h-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)] transition-all duration-1000" style={{ width: `${Math.min(100, (insightUser.daysSinceLastVisit / 60) * 100)}%` }}></div>
                    </div>
                 </div>

                 <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Risk Probability</div>
                    <div className={`text-3xl font-black ${predictChurn(insightUser, threshold).isChurnRisk ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {Math.round(predictChurn(insightUser, threshold).churnProbability * 100)}%
                    </div>
                    <div className="mt-4 flex gap-1.5">
                       {Array.from({length: 10}).map((_, i) => (
                         <div key={i} className={`h-2.5 flex-1 rounded-full transition-colors duration-1000 ${i < Math.round(predictChurn(insightUser, threshold).churnProbability * 10) ? 'bg-rose-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                       ))}
                    </div>
                 </div>
               </div>

               {/* AI Content Grid */}
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 relative">
                  {isInsightLoading && (
                    <div className="absolute inset-0 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md z-20 flex flex-col items-center justify-center rounded-[3rem]">
                       <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                       <p className="mt-6 text-[10px] font-black text-slate-900 dark:text-white animate-pulse uppercase tracking-[0.3em]">Synthesizing Data Streams...</p>
                    </div>
                  )}

                  {/* Editorial Executive Summary Box */}
                  <div className="lg:col-span-1">
                    <div className="p-10 bg-gradient-to-br from-indigo-50 to-white dark:from-slate-800 dark:to-slate-900 border-l-8 border-indigo-600 rounded-[3rem] shadow-xl h-full flex flex-col relative overflow-hidden transition-all hover:scale-[1.02]">
                       <div className="absolute -top-12 -right-8 text-[12rem] font-black text-slate-100 dark:text-slate-800/20 select-none leading-none pointer-events-none opacity-50">"</div>
                       <div className="relative z-10 flex flex-col h-full justify-between">
                         <div>
                            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-400 mb-8 pb-4 border-b border-indigo-100 dark:border-slate-700">Executive Insight</h4>
                            <div className="text-lg font-medium leading-relaxed tracking-tight text-slate-800 dark:text-white pr-4">
                              "{parsedAIContent?.summary?.[0] || 'Behavioral pattern analysis ongoing...'}"
                            </div>
                         </div>
                         <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-700 flex flex-col gap-2">
                            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Calculated Persona</div>
                            <div className="text-sm font-black tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
                              {parsedAIContent?.context?.[0] || 'Mapping persona...'}
                            </div>
                         </div>
                       </div>
                    </div>
                  </div>

                  {/* Retention Strategies List */}
                  <div className="lg:col-span-2 bg-slate-50/50 dark:bg-slate-800/30 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800">
                     <div className="flex items-center justify-between mb-10">
                       <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">Retention Strategy Vector</h4>
                       <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/40 px-4 py-1.5 rounded-full uppercase tracking-[0.2em] border border-indigo-100 dark:border-indigo-800">3 Priority Operations</span>
                     </div>

                     <div className="space-y-6">
                        {parsedAIContent?.strategies?.map((strat, i) => {
                          const parts = strat.split(':');
                          const title = parts[0].trim();
                          const execution = parts.slice(1).join(':').trim();

                          return (
                            <div key={i} className="group p-6 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl hover:border-indigo-300 dark:hover:border-indigo-800 transition-all flex items-center gap-8 group/card">
                               <div className="w-16 h-16 shrink-0 bg-slate-50 dark:bg-slate-800 rounded-3xl flex flex-col items-center justify-center border border-slate-100 dark:border-slate-700 group-hover/card:bg-indigo-600 transition-all shadow-sm">
                                 <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 group-hover/card:text-white/50 uppercase leading-none mb-1">OP</span>
                                 <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 group-hover/card:text-white leading-none">{i + 1}</span>
                               </div>
                               <div className="flex-1">
                                 <div className="flex items-center gap-3 mb-2">
                                    <h5 className="font-black text-slate-900 dark:text-white uppercase tracking-tight text-lg">{title || 'Tactical Maneuver'}</h5>
                                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-600 animate-pulse"></div>
                                 </div>
                                 <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-bold opacity-90 border-l-2 border-indigo-100 dark:border-indigo-900/50 pl-4 py-1">
                                   {execution || 'Awaiting precise tactical details from strategic engine...'}
                                 </p>
                               </div>
                               <div className="hidden sm:block opacity-0 group-hover/card:opacity-100 transition-opacity">
                                  <div className="bg-indigo-50 dark:bg-indigo-900/30 p-3 rounded-full text-indigo-600">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
                                  </div>
                               </div>
                            </div>
                          );
                        }) || [1, 2, 3].map(i => (
                          <div key={i} className="h-28 bg-slate-200/50 dark:bg-slate-800/50 animate-pulse rounded-[2.5rem]"></div>
                        ))}
                     </div>

                     <div className="mt-12 flex flex-wrap gap-6 items-center justify-between pt-8 border-t dark:border-slate-800">
                        <button onClick={() => setAnalysisUser(insightUser)} className="text-xs font-black text-indigo-600 hover:text-indigo-700 transition-all uppercase tracking-[0.2em] flex items-center gap-2 group">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transition-transform group-hover:scale-110" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.523 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>
                          Deep Behavioral Audit
                        </button>
                        <div className="flex gap-4">
                           <button className="px-8 py-4 bg-slate-900 dark:bg-slate-700 text-white font-black text-[11px] uppercase tracking-[0.2em] rounded-2xl hover:bg-black transition-all shadow-xl active:scale-95">
                              Export Profile
                           </button>
                           <button className="px-8 py-4 bg-indigo-600 text-white font-black text-[11px] uppercase tracking-[0.2em] rounded-2xl hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-300 dark:shadow-none active:scale-95">
                              Deploy Workflow
                           </button>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}
        </div>
      </section>
      
      {analysisUser && (
        <UserAnalysisModal 
          user={analysisUser} 
          prediction={predictChurn(analysisUser, threshold)} 
          onClose={() => setAnalysisUser(null)} 
        />
      )}
    </div>
  );
};
