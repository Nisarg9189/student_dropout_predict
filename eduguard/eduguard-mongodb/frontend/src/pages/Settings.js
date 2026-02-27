import React, { useState } from 'react';
import { Save, Database } from 'lucide-react';
import { PageHeader } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    await new Promise(r => setTimeout(r, 500));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings">
        <button onClick={handleSave} className="btn-primary text-xs">
          <Save className="w-3.5 h-3.5" />
          {saved ? '✓ Saved' : 'Save'}
        </button>
      </PageHeader>

      <div className="card p-6 mb-4">
        <h2 className="text-sm font-semibold text-slate-200 mb-5">Profile</h2>
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-2xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400 text-xl font-bold">
            {user?.avatar}
          </div>
          <div>
            <p className="font-semibold text-white">{user?.name}</p>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-400 text-[10px] font-mono capitalize">
              {user?.role}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1.5">Full Name</label>
            <input defaultValue={user?.name} className="input-field" />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1.5">School</label>
            <input defaultValue={user?.school} className="input-field" />
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Database className="w-4 h-4 text-brand-400" />
          <h2 className="text-sm font-semibold text-slate-200">Database Configuration</h2>
        </div>
        <div className="space-y-3">
          {[
            ['Type',          'MongoDB (Local)'],
            ['Database',      'eduguard'],
            ['Collection',    'students'],
            ['dropout = 0',   'Low Risk — will not dropout'],
            ['dropout = 1',   'Medium Risk'],
            ['dropout = 2',   'High Risk — likely to dropout'],
            ['ML Model',      'dropout_risk_model.pkl'],
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between py-2.5 border-b border-slate-800/40 last:border-0">
              <span className="text-sm text-slate-400">{label}</span>
              <span className="text-sm font-mono text-slate-200">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}