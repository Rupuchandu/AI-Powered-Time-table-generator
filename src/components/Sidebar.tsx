import React from 'react';
import { 
  LayoutDashboard, 
  Sparkles, 
  CalendarRange, 
  Sliders, 
  Layers
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isSolving: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isSolving }) => {
  const navItems = [
    { id: 'dashboard', label: 'Data Registry', icon: LayoutDashboard },
    { id: 'solver', label: 'AI Solver Engine', icon: Sparkles, badge: isSolving ? 'Running' : undefined },
    { id: 'timetable', label: 'Timetable Grid', icon: CalendarRange },
    { id: 'settings', label: 'Constraint Weights', icon: Sliders },
  ];

  return (
    <aside 
      style={{
        width: '260px',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-glass)',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.5rem 1rem',
        gap: '2rem',
        flexShrink: 0
      }}
    >
      {/* Brand Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 0.5rem' }}>
        <div 
          style={{
            background: 'linear-gradient(135deg, var(--accent-indigo), var(--accent-cyan))',
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)'
          }}
        >
          <Layers size={18} color="#fff" />
        </div>
        <div>
          <h1 
            style={{ 
              fontSize: '1.25rem', 
              fontWeight: 700, 
              background: 'linear-gradient(to right, #fff, var(--text-secondary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '0.5px'
            }}
          >
            ChronosAI
          </h1>
          <span style={{ fontSize: '0.65rem', color: 'var(--accent-cyan)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
            Timetable Engine
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                width: '100%',
                textAlign: 'left',
                position: 'relative',
                transition: 'all 0.2s ease',
                borderLeft: isActive ? '3px solid var(--accent-indigo)' : '3px solid transparent'
              }}
              className="btn"
            >
              <Icon size={18} color={isActive ? 'var(--accent-indigo)' : 'var(--text-muted)'} />
              <span style={{ fontSize: '0.9rem', fontWeight: isActive ? 600 : 400 }}>{item.label}</span>
              
              {item.badge && (
                <span 
                  style={{
                    marginLeft: 'auto',
                    fontSize: '0.65rem',
                    background: 'var(--accent-pink)',
                    color: '#fff',
                    padding: '0.15rem 0.4rem',
                    borderRadius: '10px',
                    fontWeight: 600,
                    animation: 'pulse-glow 1.5s infinite ease-in-out'
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div 
        style={{
          padding: '1rem',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border-glass)',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}
      >
        <div style={{ color: 'var(--text-secondary)', fontWeight: 500, marginBottom: '0.25rem' }}>AI Genetic Solver</div>
        <div>Generates conflict-free timetables in the browser using multi-threading Web Workers.</div>
      </div>
    </aside>
  );
};
