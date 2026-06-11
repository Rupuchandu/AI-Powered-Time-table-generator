import React from 'react';
import { 
  Play, 
  Square, 
  CheckCircle2, 
  AlertTriangle,
  Zap,
  TrendingUp,
  Activity
} from 'lucide-react';
import { SolverProgress } from '../types';

interface SolverPanelProps {
  isSolving: boolean;
  progress: SolverProgress | null;
  fitnessHistory: number[];
  onStart: () => void;
  onStop: () => void;
  hasData: boolean;
}

export const SolverPanel: React.FC<SolverPanelProps> = ({
  isSolving,
  progress,
  fitnessHistory,
  onStart,
  onStop,
  hasData
}) => {
  const fitness = progress ? progress.fitness : 0;
  const conflictsCount = progress ? progress.totalConflicts : 0;
  const generation = progress ? progress.generation : 0;
  const conflictsList = progress ? progress.conflicts : [];
  const isFinished = progress ? progress.isFinished : false;

  // Render SVG Chart Points
  const renderChartPath = () => {
    if (fitnessHistory.length < 2) return '';
    const width = 500;
    const height = 120;
    const padding = 10;
    const maxVal = Math.max(...fitnessHistory, 0.1);
    const minVal = Math.min(...fitnessHistory, 0);

    const range = maxVal - minVal || 1;
    const points = fitnessHistory.map((val, index) => {
      const x = padding + (index / (fitnessHistory.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((val - minVal) / range) * (height - 2 * padding);
      return `${x},${y}`;
    });

    return points.join(' ');
  };

  const getStatusText = () => {
    if (isSolving) return 'AI Solver Actively Evolving...';
    if (isFinished && conflictsCount === 0) return 'Optimization Complete!';
    if (isFinished && conflictsCount > 0) return 'Solver Stopped (Best Effort)';
    if (progress && !isSolving) return 'Solver Paused';
    return 'Solver Ready';
  };

  const getStatusBadgeColor = () => {
    if (isSolving) return 'var(--accent-indigo)';
    if (isFinished && conflictsCount === 0) return 'var(--color-success)';
    if (isFinished && conflictsCount > 0) return 'var(--color-warning)';
    return 'var(--text-muted)';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          AI Genetic Solver Engine
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Watch the Genetic Algorithm evolve a highly optimized, conflict-free scheduling matrix in real-time.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '2rem' }}>
        
        {/* Left Side: Controls and Status */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Controls Card */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Solver Control Hub
              </span>
              <span 
                style={{
                  fontSize: '0.75rem',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '20px',
                  background: getStatusBadgeColor(),
                  color: '#fff',
                  fontWeight: 600
                }}
              >
                {getStatusText()}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              {!isSolving ? (
                <button
                  onClick={onStart}
                  disabled={!hasData}
                  className="btn btn-primary"
                  style={{
                    flex: 1,
                    padding: '0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    opacity: hasData ? 1 : 0.5,
                    cursor: hasData ? 'pointer' : 'not-allowed'
                  }}
                >
                  <Play size={16} fill="#fff" /> Start AI Solver
                </button>
              ) : (
                <button
                  onClick={onStop}
                  className="btn btn-secondary"
                  style={{
                    flex: 1,
                    padding: '0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    border: '1px solid var(--color-error)',
                    color: 'var(--color-error)',
                    background: 'rgba(239, 68, 68, 0.05)'
                  }}
                >
                  <Square size={16} fill="var(--color-error)" /> Terminate Solving
                </button>
              )}
            </div>

            {!hasData && (
              <p style={{ color: 'var(--color-warning)', fontSize: '0.75rem', textAlign: 'center' }}>
                * Setup teachers, subjects, rooms, and sections first in the Data Registry tab.
              </p>
            )}
          </div>

          {/* Live Metric Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            
            {/* Fitness Metric */}
            <div className="glass-card" style={{ padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Zap size={14} color="var(--accent-indigo)" /> Current Fitness
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.5rem' }}>
                {(fitness * 100).toFixed(1)}%
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Target: 100.0% (Conflict Free)
              </span>
              <div style={{
                position: 'absolute',
                right: '-10px',
                bottom: '-10px',
                opacity: 0.05,
                color: 'var(--accent-indigo)'
              }}>
                <Zap size={80} />
              </div>
            </div>

            {/* Hard Conflicts Metric */}
            <div className="glass-card" style={{ padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <AlertTriangle size={14} color={conflictsCount > 0 ? 'var(--color-error)' : 'var(--color-success)'} /> Hard Conflicts
              </div>
              <div style={{ 
                fontSize: '2rem', 
                fontWeight: 800, 
                color: conflictsCount > 0 ? 'var(--color-error)' : 'var(--color-success)', 
                marginTop: '0.5rem' 
              }}>
                {conflictsCount}
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {conflictsCount > 0 ? 'Requires optimization' : 'Perfect schedule!'}
              </span>
              <div style={{
                position: 'absolute',
                right: '-10px',
                bottom: '-10px',
                opacity: 0.05,
                color: conflictsCount > 0 ? 'var(--color-error)' : 'var(--color-success)'
              }}>
                <AlertTriangle size={80} />
              </div>
            </div>

            {/* Generations Metric */}
            <div className="glass-card" style={{ padding: '1.25rem', gridColumn: 'span 2' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Activity size={14} color="var(--accent-cyan)" /> Evolved Generations
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {generation}
                </span>
              </div>
              
              {/* Fake progress bar to show evolution animation */}
              <div style={{ width: '100%', height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px', marginTop: '0.75rem', overflow: 'hidden' }}>
                <div 
                  style={{ 
                    height: '100%', 
                    width: isSolving ? `${(generation % 100)}%` : isFinished ? '100%' : '0%', 
                    background: 'linear-gradient(to right, var(--accent-indigo), var(--accent-cyan))',
                    transition: 'width 0.2s ease'
                  }} 
                />
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Graph & Conflict Tracker */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Fitness History Chart */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={16} color="var(--accent-cyan)" /> Convergence Curve
            </h3>

            {fitnessHistory.length > 1 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <svg viewBox="0 0 500 120" style={{ width: '100%', height: '120px', overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.2"/>
                      <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.0"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1="10" y1="10" x2="490" y2="10" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="10" y1="60" x2="490" y2="60" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="10" y1="110" x2="490" y2="110" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />

                  {/* Area fill */}
                  <path
                    d={`M 10,110 L ${renderChartPath()} L 490,110 Z`}
                    fill="url(#chartGlow)"
                  />
                  
                  {/* Polyline path */}
                  <polyline
                    fill="none"
                    stroke="var(--accent-cyan)"
                    strokeWidth="2"
                    points={renderChartPath()}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ filter: 'drop-shadow(0 2px 4px rgba(6, 182, 212, 0.4))' }}
                  />
                </svg>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  <span>Gen 0</span>
                  <span>Evolving Progress (Fitness vs Generation)</span>
                  <span>Gen {generation}</span>
                </div>
              </div>
            ) : (
              <div style={{ height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', border: '1px dashed var(--border-glass)', borderRadius: 'var(--radius-sm)' }}>
                No active session run history yet. Click "Start AI Solver" to generate.
              </div>
            )}
          </div>

          {/* Active Conflict Tracker */}
          <div className="glass-card" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={16} color={conflictsCount > 0 ? 'var(--color-error)' : 'var(--color-success)'} /> 
              Active Constraint Violations ({conflictsCount})
            </h3>

            <div style={{ 
              flex: 1, 
              maxHeight: '160px', 
              overflowY: 'auto', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '0.5rem',
              paddingRight: '0.5rem'
            }}>
              {conflictsCount === 0 ? (
                <div style={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: 'var(--color-success)', 
                  textAlign: 'center', 
                  gap: '0.5rem',
                  fontSize: '0.85rem'
                }}>
                  <CheckCircle2 size={24} />
                  <div>Timetable is 100% valid! All hard constraints satisfied successfully.</div>
                </div>
              ) : (
                conflictsList.map((conflict, index) => (
                  <div 
                    key={index} 
                    style={{
                      padding: '0.5rem 0.75rem',
                      background: 'rgba(239, 68, 68, 0.05)',
                      borderLeft: '3px solid var(--color-error)',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary)',
                      lineHeight: '1.4'
                    }}
                  >
                    {conflict}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
