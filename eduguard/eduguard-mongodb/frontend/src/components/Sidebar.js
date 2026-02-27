import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, LayoutDashboard, Users, BarChart3, Settings, LogOut, ChevronRight, Database } from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/students',  icon: Users,           label: 'Students'  },
  { to: '/analytics', icon: BarChart3,        label: 'Analytics' },
  { to: '/settings',  icon: Settings,         label: 'Settings'  },
];

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className={`fixed left-0 top-0 h-screen z-40 flex flex-col bg-slate-900/95 border-r border-slate-800/60 backdrop-blur-xl transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>

      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-800/60 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 rounded-lg bg-brand-500/20 border border-brand-500/30 flex items-center justify-center flex-shrink-0">
          <GraduationCap className="w-4 h-4 text-brand-400" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-bold text-white text-sm">EduGuard</div>
            <div className="text-[10px] text-brand-400 font-mono uppercase tracking-widest">AI Powered</div>
          </div>
        )}
      </div>

      <nav className="flex-1 px-2 py-4 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `${isActive ? 'nav-item-active' : 'nav-item-inactive'} ${collapsed ? 'justify-center px-2' : ''} relative group`
          }>
            <Icon className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                {label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="mx-2 mb-2 px-3 py-2 rounded-xl bg-green-500/5 border border-green-500/15 flex items-center gap-2">
          <Database className="w-3 h-3 text-brand-400 flex-shrink-0" />
          <span className="text-[10px] font-mono text-brand-400">MongoDB Connected</span>
        </div>
      )}

      <button onClick={() => setCollapsed(!collapsed)}
        className="mx-2 mb-2 flex items-center justify-center p-2 rounded-xl hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-all">
        <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${collapsed ? '' : 'rotate-180'}`} />
      </button>

      <div className={`border-t border-slate-800/60 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
        {collapsed ? (
          <button onClick={() => { logout(); navigate('/login'); }}
            className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 hover:text-red-400 transition-all">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400 text-xs font-bold flex-shrink-0">
              {user?.avatar || '??'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-slate-200 truncate">{user?.name}</div>
              <div className="text-[10px] text-brand-400 font-mono capitalize">{user?.role}</div>
            </div>
            <button onClick={() => { logout(); navigate('/login'); }}
              className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-all flex-shrink-0">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}