
import React, { useState } from 'react';
import { UserActivity, PredictionResult, UserEvent } from '../types';

interface UserAnalysisModalProps {
  user: UserActivity;
  prediction: PredictionResult;
  onClose: () => void;
}

const EventIcon: React.FC<{ type: UserEvent['type'] }> = ({ type }) => {
  switch (type) {
    case 'visit':
      return <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 p-1.5 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" /></svg></div>;
    case 'milestone':
      return <div className="bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 p-1.5 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2a1 1 0 011-1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2l4.247.616a1 1 0 01.554 1.705l-3.073 3a1 1 0 01-.287.884l.725 4.231a1 1 0 01-1.451 1.054L11 16.69l-3.79 1.994a1 1 0 01-1.451-1.054l.725-4.23a1 1 0 01-.287-.885l-3.073-3a1 1 0 01.554-1.705l4.247-.616 2.179-4.456A1 1 0 0112 2z" clipRule="evenodd" /></svg></div>;
    case 'subscription':
      return <div className="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 p-1.5 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" /><path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" /></svg></div>;
    case 'engagement':
      return <div className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 p-1.5 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /><path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" /></svg></div>;
    default:
      return <div className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700"></div>;
  }
};

const MiniCalendar: React.FC<{ onSelect: (date: string) => void, onClose: () => void }> = ({ onSelect, onClose }) => {
  const [currentDate] = useState(new Date());
  const month = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();
  const today = currentDate.getDate();
  
  const daysInMonth = new Date(year, currentDate.getMonth() + 1, 0).getDate();
  const startDay = new Date(year, currentDate.getMonth(), 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: startDay }, (_, i) => i);

  return (
    <div className="absolute bottom-full right-0 mb-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-5 w-72 animate-in fade-in slide-in-from-bottom-2 duration-200 z-[70] backdrop-blur-xl bg-opacity-95">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">{month} {year}</h4>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-400 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <span key={d} className="text-[10px] font-bold text-slate-400 uppercase">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {blanks.map(b => <div key={`b-${b}`} className="h-8 w-8"></div>)}
        {days.map(d => (
          <button 
            key={d} 
            onClick={() => onSelect(`${year}-${(currentDate.getMonth()+1).toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`)}
            className={`h-8 w-8 text-xs flex items-center justify-center rounded-lg transition-all ${
              d === today ? 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200 font-bold' : 'hover:bg-indigo-600 hover:text-white dark:text-slate-300'
            }`}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
};

export const UserAnalysisModal: React.FC<UserAnalysisModalProps> = ({ user, prediction, onClose }) => {
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [scheduledDate, setScheduledDate] = useState<string | null>(null);

  const toggleEvent = (id: string) => setExpandedEventId(expandedEventId === id ? null : id);

  const handleSchedule = (date: string) => {
    setScheduledDate(date);
    setShowCalendar(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-hidden">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col transition-colors border border-slate-200 dark:border-slate-800">
        <div className="p-6 border-b dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Retention Deep Dive: {user.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{user.email} • {user.subscriptionTier} Tier</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 transition-colors">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Churn Risk Velocity</p>
                <div className="flex items-center gap-4">
                  <div className={`text-4xl font-black ${prediction.isChurnRisk ? 'text-red-500' : 'text-emerald-500'}`}>{(prediction.churnProbability * 100).toFixed(0)}%</div>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${prediction.isChurnRisk ? 'bg-red-100 text-red-700 dark:bg-red-900/40' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40'}`}>{prediction.isChurnRisk ? 'Intervention Required' : 'Healthy Profile'}</span>
                </div>
              </div>
              <div className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 transition-colors">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Primary Churn Driver</p>
                <div className="text-xl font-bold text-slate-800 dark:text-white uppercase tracking-tight">{prediction.contributingFactors[0]?.factor}</div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">Impact score: +{Math.abs(prediction.contributingFactors[0]?.impact).toFixed(2)}</p>
              </div>
            </div>

            <div className="p-8 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-100 dark:border-slate-800 transition-colors">
               <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">Attribute Contribution Breakdown</h4>
               <div className="space-y-4">
                  {prediction.contributingFactors.map((factor, i) => (
                    <div key={i} className="flex items-center justify-between group">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 transition-colors">{factor.factor}</span>
                      <div className="flex items-center gap-4 flex-1 max-w-[200px] ml-6">
                         <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full flex-1 overflow-hidden">
                            <div className={`h-full transition-all duration-1000 ${factor.impact > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, Math.abs(factor.impact * 20))}%` }}></div>
                         </div>
                         <span className={`font-mono font-bold text-[10px] w-14 text-right ${factor.impact > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>{factor.impact > 0 ? '+' : ''}{factor.impact.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>

          <div className="bg-slate-50/50 dark:bg-slate-800/20 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 h-fit transition-colors">
            <h3 className="font-black text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-8 flex items-center gap-3"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v2h2v-2zm0-8H9v6h2V5z" clipRule="evenodd" /></svg>Behavioral History</h3>
            <div className="space-y-8 relative before:absolute before:inset-0 before:left-[19px] before:border-l-2 before:border-slate-200 dark:before:border-slate-800">
              {user.events && user.events.length > 0 ? (
                user.events.map((event) => (
                  <div key={event.id} className="relative pl-12 group cursor-pointer" onClick={() => toggleEvent(event.id)}>
                    <div className="absolute left-0 top-1 z-10 transition-transform group-hover:scale-110"><EventIcon type={event.type} /></div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start"><span className={`text-xs font-black transition-colors ${expandedEventId === event.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'}`}>{event.label}</span><span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">{event.date}</span></div>
                      <p className={`text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 ${expandedEventId === event.id ? '' : 'line-clamp-2'}`}>{event.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10"><div className="text-slate-300 font-bold uppercase text-[10px]">No historical markers</div></div>
              )}
            </div>
          </div>
        </div>

        <div className="p-8 border-t dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex flex-col sm:flex-row justify-between items-center gap-6 shrink-0 transition-colors">
          <div className="flex-1 flex items-center gap-4">
            {scheduledDate ? (
                <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400 animate-in fade-in slide-in-from-left-3 duration-500">
                    <div className="bg-emerald-100 dark:bg-emerald-900/30 p-1.5 rounded-lg"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg></div>
                    <span className="text-xs font-black uppercase tracking-widest">Follow-up set: {scheduledDate}</span>
                </div>
            ) : (
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Strategic Action Plan Pending</p>
            )}
          </div>
          <div className="flex gap-4 relative">
            <button onClick={onClose} className="px-5 py-2 text-slate-600 dark:text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-900 transition-colors">Discard</button>
            <div className="relative">
              <button onClick={() => setShowCalendar(!showCalendar)} className="px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-white dark:hover:bg-slate-800 transition-all flex items-center gap-2 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>
                {scheduledDate ? 'Modify Follow-up' : 'Schedule Follow-up'}
              </button>
              {showCalendar && <MiniCalendar onSelect={handleSchedule} onClose={() => setShowCalendar(false)} />}
            </div>
            <button className={`px-8 py-3 font-black text-xs uppercase tracking-widest rounded-xl shadow-lg transition-all active:scale-95 ${scheduledDate ? 'bg-slate-200 text-slate-500' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 dark:shadow-none'}`}>
              Initiate Outreach
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
