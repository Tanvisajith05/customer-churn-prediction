
import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  subValue?: string;
  colorClass?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, subValue, colorClass = "text-indigo-600" }) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between transition-colors">
      <div className="flex justify-between items-start">
        <span className="text-slate-500 dark:text-slate-400 text-sm font-medium">{label}</span>
        {icon && <div className="text-slate-400 dark:text-slate-500">{icon}</div>}
      </div>
      <div className="mt-2">
        <h3 className={`text-2xl font-bold ${colorClass}`}>{value}</h3>
        {subValue && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{subValue}</p>}
      </div>
    </div>
  );
};