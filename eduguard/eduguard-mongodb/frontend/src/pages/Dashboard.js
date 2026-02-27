import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ScatterChart, Scatter
} from 'recharts';
import { Users, AlertTriangle, TrendingUp, Shield, RefreshCw } from 'lucide-react';
import { studentsAPI } from '../services/api';
import { StatCard, RiskBadge, PageHeader, LoadingSpinner, ErrorBox } from '../components/UI';

const PIE_COLORS = ['#25a36c', '#f97316', '#ef4444'];

const TT = ({ active, payload }) => active && payload?.length ? (
  <div className="card px-3 py-2 text-xs font-mono space-y-0.5">
    {payload.map((p, i) => (
      <div key={i} style={{ color: p.color }}>
        {p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
      </div>
    ))}
  </div>
) : null;

export default function Dashboard() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const r = await studentsAPI.dashboard();
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner />;
  if (error)   return <ErrorBox message={error} />;
  if (!data)   return null;

  const { counts, averages, recentHighRisk, warningDist, scatterData } = data;

  const pieData = [
    { name: 'Low (0)',    value: counts.low    },
    { name: 'Medium (1)', value: counts.medium },
    { name: 'High (2)',   value: counts.high   },
  ];

  const scatter = (scatterData || []).map(s => ({
    name: s.name,
    attendance: s.attendance_rate,
    gpa: s.gpa_current,
    dropout: s.dropout,
  }));

  return (
    <div>
      <PageHeader title="Risk Dashboard" subtitle="Live dropout predictions from MongoDB">
        <button onClick={load} className="btn-secondary text-xs">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </PageHeader>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Students" value={counts.total}  subtitle="In MongoDB"       icon={Users}         color="blue"   />
        <StatCard title="High Risk"      value={counts.high}   subtitle="dropout = 2"      icon={AlertTriangle} color="red"    trend="up"   trendValue={`${((counts.high/counts.total)*100).toFixed(1)}%`} />
        <StatCard title="Medium Risk"    value={counts.medium} subtitle="dropout = 1"      icon={TrendingUp}    color="orange" trendValue={`${((counts.medium/counts.total)*100).toFixed(1)}%`} />
        <StatCard title="Low Risk"       value={counts.low}    subtitle="dropout = 0"      icon={Shield}        color="brand"  trendValue={`${((counts.low/counts.total)*100).toFixed(1)}%`} />
      </div>

      {/* Averages */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card p-5">
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Average GPA</p>
          <p className="text-4xl font-bold text-brand-400 mt-1">{averages.gpa}</p>
          <p className="text-xs text-slate-500 mt-1">Across all students</p>
        </div>
        <div className="card p-5">
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Average Attendance</p>
          <p className="text-4xl font-bold text-brand-400 mt-1">{averages.attendance}%</p>
          <p className="text-xs text-slate-500 mt-1">Across all students</p>
        </div>
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Pie chart */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-4">Dropout Distribution</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" stroke="none">
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip content={<TT />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-around mt-2">
            {pieData.map((p, i) => (
              <div key={p.name} className="text-center">
                <div className="text-xl font-bold" style={{ color: PIE_COLORS[i] }}>{p.value}</div>
                <div className="text-[10px] text-slate-500">{p.name}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Warning bar chart */}
        <div className="card p-5 col-span-2">
          <h2 className="text-sm font-semibold text-slate-200 mb-4">Academic Warning Count Distribution</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={warningDist || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="_id" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} />
              <Bar dataKey="count" fill="#25a36c" radius={[4,4,0,0]} name="Students" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Scatter */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-1">Attendance vs GPA</h2>
          <p className="text-[10px] text-slate-500 mb-3 font-mono">Colored by dropout value (0/1/2)</p>
          <ResponsiveContainer width="100%" height={200}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="attendance" name="Attendance" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="gpa" name="GPA" domain={[0,4]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0]?.payload;
                const c = ['#25a36c','#f97316','#ef4444'];
                return (
                  <div className="card px-3 py-2 text-xs">
                    <p className="text-white font-medium mb-1">{d.name}</p>
                    <p className="text-slate-400">Attendance: {d.attendance?.toFixed(1)}%</p>
                    <p className="text-slate-400">GPA: {d.gpa?.toFixed(2)}</p>
                    <p style={{ color: c[d.dropout] }}>
                      Dropout: {d.dropout} ({d.dropout===2?'High':d.dropout===1?'Medium':'Low'})
                    </p>
                  </div>
                );
              }} />
              <Scatter data={scatter}>
                {scatter.map((e, i) => (
                  <Cell key={i} fill={['#25a36c','#f97316','#ef4444'][e.dropout]} fillOpacity={0.75} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            {[['Low (0)','#25a36c'],['Medium (1)','#f97316'],['High (2)','#ef4444']].map(([l,c]) => (
              <div key={l} className="flex items-center gap-1.5 text-[10px] text-slate-400">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                {l}
              </div>
            ))}
          </div>
        </div>

        {/* Recent high risk */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-4">Recent High Risk Students</h2>
          <div className="space-y-2.5">
            {(recentHighRisk || []).map(s => (
              <div key={s._id} className="flex items-center justify-between p-3 rounded-xl bg-red-500/5 border border-red-500/15">
                <div>
                  <p className="text-sm font-medium text-white">{s.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    GPA: {s.gpa_current?.toFixed(2)} • Att: {s.attendance_rate?.toFixed(1)}% • Warn: {s.academic_warning_count}
                  </p>
                </div>
                <RiskBadge dropout={s.dropout} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}