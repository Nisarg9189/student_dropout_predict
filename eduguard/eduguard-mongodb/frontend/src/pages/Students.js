import React, { useState, useEffect, useCallback } from 'react';
import { Search, Eye, X } from 'lucide-react';
import { studentsAPI } from '../services/api';
import { RiskBadge, RiskBar, PageHeader, LoadingSpinner, ErrorBox } from '../components/UI';

export default function Students() {
  const [students, setStudents]     = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [page, setPage]             = useState(1);
  const [selected, setSelected]     = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await studentsAPI.list({ search, risk: riskFilter, page, limit: 10 });
      setStudents(r.data.students);
      setPagination(r.data.pagination);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  }, [search, riskFilter, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, riskFilter]);

  return (
    <div>
      <PageHeader title="Students" subtitle={`${pagination.total} students in MongoDB`} />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="input-field pl-9" placeholder="Search name, school, department..." />
        </div>
        <div className="flex gap-2">
          {[['all','All'],['high','High (2)'],['medium','Medium (1)'],['low','Low (0)']].map(([val, label]) => (
            <button key={val} onClick={() => setRiskFilter(val)}
              className={`px-3 py-2 rounded-xl text-xs font-mono transition-all ${
                riskFilter === val
                  ? val === 'high'   ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : val === 'medium' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                  : val === 'low'    ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                  : 'bg-slate-700 text-slate-200 border border-slate-600'
                  : 'bg-slate-800/60 text-slate-400 border border-slate-700/40 hover:border-slate-600'
              }`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="mb-4"><ErrorBox message={error} /></div>}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800/60 bg-slate-900/40">
                {['Student','School','GPA','Attendance','Credits','Warnings','Dropout','Risk',''].map(h => (
                  <th key={h} className="px-4 py-3.5 text-left text-[10px] font-mono uppercase tracking-widest text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="py-10 text-center text-slate-500 text-sm">Loading...</td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan={9} className="py-10 text-center text-slate-500 text-sm">No students found</td></tr>
              ) : students.map(s => (
                <React.Fragment key={s._id}>
                  <tr className={`border-b border-slate-800/20 hover:bg-slate-800/20 transition-colors ${selected === s._id ? 'bg-brand-500/5' : ''}`}>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-medium text-slate-200">{s.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{s.department}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-400">{s.school}</td>
                    <td className="px-4 py-3.5">
                      <span className={`text-sm font-mono font-medium ${s.gpa_current < 2.0 ? 'text-red-400' : s.gpa_current < 2.8 ? 'text-orange-400' : 'text-brand-400'}`}>
                        {s.gpa_current?.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`text-sm font-mono ${s.attendance_rate < 65 ? 'text-red-400' : s.attendance_rate < 78 ? 'text-orange-400' : 'text-slate-300'}`}>
                        {s.attendance_rate?.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm font-mono text-slate-400">{s.credits_completed}</td>
                    <td className="px-4 py-3.5">
                      <span className={`text-sm font-mono font-medium ${s.academic_warning_count >= 3 ? 'text-red-400' : s.academic_warning_count >= 1 ? 'text-orange-400' : 'text-slate-400'}`}>
                        {s.academic_warning_count}
                      </span>
                    </td>
                    {/* ML MODEL OUTPUT COLUMN */}
                    <td className="px-4 py-3.5">
                      <span className={`text-xl font-bold font-mono ${s.dropout === 2 ? 'text-red-400' : s.dropout === 1 ? 'text-orange-400' : 'text-brand-400'}`}>
                        {s.dropout}
                      </span>
                    </td>
                    <td className="px-4 py-3.5"><RiskBadge dropout={s.dropout} /></td>
                    <td className="px-4 py-3.5">
                      <button onClick={() => setSelected(selected === s._id ? null : s._id)}
                        className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-500 hover:text-slate-200 transition-all">
                        {selected === s._id ? <X className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                  </tr>

                  {/* Expanded detail */}
                  {selected === s._id && (
                    <tr className="border-b border-slate-800/20">
                      <td colSpan={9} className="px-4 py-4 bg-slate-900/60">
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                          {[
                            ['Age',              s.age],
                            ['GPA History',      s.gpa_history?.toFixed(2)],
                            ['GPA Mean',         s.gpa_mean?.toFixed(2)],
                            ['GPA Trend',        s.gpa_trend?.toFixed(3)],
                            ['Att. Mean',        s.attendance_mean?.toFixed(1) + '%'],
                            ['Att. Trend',       s.attendance_trend?.toFixed(2)],
                            ['Enroll Gap (mo)',  s.enrollment_gap_months],
                            ['Advisor Meetings', s.advisor_meeting_count],
                            ['Dropout Duration', s.dropout_duration],
                            ['Gender Male',      s.gender_Male],
                            ['Gender Other',     s.gender_Other],
                            ['Dropout Value',    s.dropout],
                          ].map(([label, val]) => (
                            <div key={label} className="bg-slate-800/40 rounded-xl p-3">
                              <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500 mb-1">{label}</p>
                              <p className={`text-sm font-mono font-medium ${
                                label === 'Dropout Value'
                                  ? s.dropout===2 ? 'text-red-400' : s.dropout===1 ? 'text-orange-400' : 'text-brand-400'
                                  : 'text-slate-200'
                              }`}>{val ?? '—'}</p>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3.5 border-t border-slate-800/60">
          <p className="text-xs text-slate-500 font-mono">
            {pagination.total} total • Page {pagination.page} of {pagination.pages}
          </p>
          <div className="flex gap-1">
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs disabled:opacity-40">
              ← Prev
            </button>
            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
              const p = Math.max(1, Math.min(page-2, pagination.pages-4)) + i;
              return (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-7 h-7 rounded-lg text-xs font-mono transition-all ${page===p ? 'bg-brand-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-400'}`}>
                  {p}
                </button>
              );
            })}
            <button onClick={() => setPage(p => Math.min(pagination.pages, p+1))} disabled={page===pagination.pages}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs disabled:opacity-40">
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}