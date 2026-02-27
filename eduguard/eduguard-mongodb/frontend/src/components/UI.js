import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export function StatCard({ title, value, subtitle, icon: Icon, color = 'brand', trend, trendValue }) {
  const colors = {
    brand:  'text-brand-400 bg-brand-500/10 border-brand-500/20',
    red:    'text-red-400 bg-red-500/10 border-red-500/20',
    orange: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    blue:   'text-blue-400 bg-blue-500/10 border-blue-500/20',
  };
  return (
    <div className="card p-5 flex flex-col gap-3 card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        <div className={`p-2.5 rounded-xl border ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{subtitle}</p>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-mono ${trend === 'up' ? 'text-red-400' : trend === 'down' ? 'text-brand-400' : 'text-slate-500'}`}>
            {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : trend === 'down' ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
            {trendValue}
          </div>
        )}
      </div>
    </div>
  );
}

export function RiskBadge({ dropout }) {
  if (dropout === 2) return <span className="badge-high"><span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />High Risk</span>;
  if (dropout === 1) return <span className="badge-medium"><span className="w-1.5 h-1.5 rounded-full bg-orange-400" />Medium Risk</span>;
  return <span className="badge-low"><span className="w-1.5 h-1.5 rounded-full bg-brand-400" />Low Risk</span>;
}

export function RiskBar({ dropout }) {
  const score  = dropout === 2 ? 85 : dropout === 1 ? 55 : 20;
  const color  = dropout === 2 ? 'bg-red-500' : dropout === 1 ? 'bg-orange-500' : 'bg-brand-500';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-mono text-slate-400 w-6 text-right">{score}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">{title}</h1>
        {subtitle && <p className="text-slate-400 text-sm">{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </div>
  );
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex gap-1.5">
        {[0,1,2].map(i => (
          <div key={i} className="w-2 h-2 rounded-full bg-brand-400 animate-bounce"
            style={{ animationDelay: `${i*0.15}s` }} />
        ))}
      </div>
    </div>
  );
}

export function ErrorBox({ message }) {
  return (
    <div className="card p-4 border-red-500/20 bg-red-500/5 text-red-400 text-sm">
      ⚠️ {message}
    </div>
  );
}