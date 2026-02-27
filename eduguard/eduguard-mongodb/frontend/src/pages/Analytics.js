import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend } from 'recharts';
import { studentsAPI } from '../services/api';
import { PageHeader, LoadingSpinner, ErrorBox } from '../components/UI';

const COLORS = ['#25a36c', '#f97316', '#ef4444'];
const LABELS = ['Low (0)', 'Medium (1)', 'High (2)'];

const TT = ({ active, payload, label }) => active && payload?.length ? (
  <div className="card px-3 py-2 text-xs font-mono space-y-0.5">
    <p className="text-slate-300 mb-1">{label}</p>
    {payload.map((p,i) => <div key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</div>)}
  </div>
) : null;

export default function Analytics() {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    studentsAPI.featureStats()
      .then(r => setStats(r.data))
      .catch(err => setError(err.response?.data?.error || 'Failed.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error)   return <ErrorBox message={error} />;

  const byLevel = [0,1,2].map(l => stats.find(s => s._id === l) || { _id: l, count: 0 });

  const barData = [
    { metric: 'GPA',         ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], +(s.avgGpa||0).toFixed(2)])) },
    { metric: 'Attendance',  ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], +(s.avgAttendance||0).toFixed(1)])) },
    { metric: 'Credits/10',  ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], +((s.avgCredits||0)/10).toFixed(1)])) },
    { metric: 'Meetings',    ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], +(s.avgAdvisorMeetings||0).toFixed(1)])) },
    { metric: 'Warnings',    ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], +(s.avgWarnings||0).toFixed(1)])) },
  ];

  const radarData = [
    { metric: 'GPA',         ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], +(((s.avgGpa||0)/4)*100).toFixed(0)])) },
    { metric: 'Attendance',  ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], +(s.avgAttendance||0).toFixed(0)])) },
    { metric: 'Meetings',    ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], Math.min(100, +((s.avgAdvisorMeetings||0)*15).toFixed(0))])) },
    { metric: 'No Warnings', ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], Math.max(0, 100-+((s.avgWarnings||0)*20).toFixed(0))])) },
    { metric: 'Credits',     ...Object.fromEntries(byLevel.map(s => [LABELS[s._id], Math.min(100, +((s.avgCredits||0)/1.2).toFixed(0))])) },
  ];

  return (
    <div>
      <PageHeader title="ML Feature Analytics" subtitle="Feature averages grouped by dropout value (0 = Low, 1 = Medium, 2 = High)" />

      {/* Count cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {byLevel.map(s => (
          <div key={s._id} className={`card p-5 border-l-4 ${s._id===2?'border-red-500':s._id===1?'border-orange-500':'border-brand-500'}`}>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">dropout = {s._id}</p>
            <p className={`text-3xl font-bold ${s._id===2?'text-red-400':s._id===1?'text-orange-400':'text-brand-400'}`}>{s.count}</p>
            <p className="text-xs text-slate-500 mt-1">{LABELS[s._id]}</p>
          </div>
        ))}
      </div>

      {/* Feature averages table */}
      <div className="card overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-slate-800/60">
          <h2 className="text-sm font-semibold text-slate-200">Average Feature Values by Dropout Level</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800/40">
              <th className="px-5 py-3 text-left text-[10px] font-mono uppercase tracking-widest text-slate-500">Feature</th>
              {byLevel.map(s => (
                <th key={s._id} className={`px-5 py-3 text-left text-[10px] font-mono uppercase ${s._id===2?'text-red-400':s._id===1?'text-orange-400':'text-brand-400'}`}>
                  dropout = {s._id}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ['GPA Current',      s => s.avgGpa?.toFixed(2)],
              ['GPA Trend',        s => s.avgGpaTrend?.toFixed(3)],
              ['Attendance Rate',  s => s.avgAttendance?.toFixed(1) + '%'],
              ['Attendance Trend', s => s.avgAttendanceTrend?.toFixed(2)],
              ['Credits Done',     s => s.avgCredits?.toFixed(0)],
              ['Warnings',         s => s.avgWarnings?.toFixed(1)],
              ['Advisor Meetings', s => s.avgAdvisorMeetings?.toFixed(1)],
              ['Count',            s => s.count],
            ].map(([label, fn]) => (
              <tr key={label} className="border-b border-slate-800/20 hover:bg-slate-800/20 transition-colors">
                <td className="px-5 py-3 text-sm text-slate-300 font-medium">{label}</td>
                {byLevel.map(s => (
                  <td key={s._id} className={`px-5 py-3 text-sm font-mono font-medium ${s._id===2?'text-red-300':s._id===1?'text-orange-300':'text-brand-300'}`}>
                    {fn(s) ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-4">Feature Comparison by Dropout Level</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              {LABELS.map((label, i) => (
                <Bar key={label} dataKey={label} fill={COLORS[i]} radius={[3,3,0,0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-1">Student Profile Radar</h2>
          <p className="text-[10px] text-slate-500 mb-3 font-mono">Higher = better performance</p>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1e293b" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 10 }} />
              {LABELS.map((label, i) => (
                <Radar key={label} dataKey={label} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.1} strokeWidth={2} />
              ))}
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}