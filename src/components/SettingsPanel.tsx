import React from 'react';
import { Sliders, ShieldAlert } from 'lucide-react';
import { SolverConfig } from '../types';

interface SettingsPanelProps {
  config: SolverConfig;
  setConfig: React.Dispatch<React.SetStateAction<SolverConfig>>;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ config, setConfig }) => {
  const handleWeightChange = (key: keyof SolverConfig['constraintWeights'], val: number) => {
    setConfig((prev) => ({
      ...prev,
      constraintWeights: {
        ...prev.constraintWeights,
        [key]: val,
      },
    }));
  };

  const handleConfigChange = (key: keyof Omit<SolverConfig, 'constraintWeights'>, val: number) => {
    setConfig((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          AI Parameter Tuning & Weights
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Tune the Genetic Algorithm settings and penalty coefficients to prioritize specific constraints.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        {/* Left Side: GA Parameters */}
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-indigo)' }}>
            <Sliders size={18} /> Evolutionary Parameters
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Population Size */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <label className="form-label" style={{ margin: 0 }}>Population Size</label>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>{config.populationSize}</span>
              </div>
              <input
                type="range"
                min="20"
                max="300"
                step="10"
                value={config.populationSize}
                onChange={(e) => handleConfigChange('populationSize', Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent-indigo)' }}
              />
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Larger populations explore more solutions but increase compute time per generation.
              </p>
            </div>

            {/* Mutation Rate */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <label className="form-label" style={{ margin: 0 }}>Mutation Rate</label>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>{(config.mutationRate * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.5"
                step="0.01"
                value={config.mutationRate}
                onChange={(e) => handleConfigChange('mutationRate', Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent-indigo)' }}
              />
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Probability of random schedule alterations. Higher rates maintain genetic diversity but prevent stability.
              </p>
            </div>

            {/* Max Generations */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <label className="form-label" style={{ margin: 0 }}>Max Generations</label>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>{config.maxGenerations}</span>
              </div>
              <input
                type="range"
                min="100"
                max="2000"
                step="50"
                value={config.maxGenerations}
                onChange={(e) => handleConfigChange('maxGenerations', Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent-indigo)' }}
              />
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Upper limit of iterations the algorithm will execute before terminating.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Penalty Weights */}
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-pink)' }}>
            <ShieldAlert size={18} /> Constraint Penalty Coefficients
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '-0.5rem' }}>
            Higher penalties force the solver to avoid these violations at all costs. Set to 100+ for hard limits.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '380px', overflowY: 'auto', paddingRight: '0.5rem' }}>
            
            {/* Hard Constraints */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Hard Constraints (Essential)
              </span>

              {/* Teacher Conflict */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Teacher Clashes</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Double booking instructors in same slot</div>
                </div>
                <input
                  type="number"
                  value={config.constraintWeights.teacherConflict}
                  onChange={(e) => handleWeightChange('teacherConflict', Number(e.target.value))}
                  className="form-input"
                  style={{ width: '80px', padding: '0.3rem 0.5rem' }}
                />
              </div>

              {/* Room Conflict */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Room Clashes</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Booking same room for multiple classes</div>
                </div>
                <input
                  type="number"
                  value={config.constraintWeights.roomConflict}
                  onChange={(e) => handleWeightChange('roomConflict', Number(e.target.value))}
                  className="form-input"
                  style={{ width: '80px', padding: '0.3rem 0.5rem' }}
                />
              </div>

              {/* Teacher Availability */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Availability Violations</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Scheduling teacher in blocked hours</div>
                </div>
                <input
                  type="number"
                  value={config.constraintWeights.teacherAvailability}
                  onChange={(e) => handleWeightChange('teacherAvailability', Number(e.target.value))}
                  className="form-input"
                  style={{ width: '80px', padding: '0.3rem 0.5rem' }}
                />
              </div>

              {/* Room Type Mismatch */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Room Type Mismatches</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Labs in classrooms, lectures in labs</div>
                </div>
                <input
                  type="number"
                  value={config.constraintWeights.roomTypeMismatch}
                  onChange={(e) => handleWeightChange('roomTypeMismatch', Number(e.target.value))}
                  className="form-input"
                  style={{ width: '80px', padding: '0.3rem 0.5rem' }}
                />
              </div>
            </div>

            <hr style={{ border: 'none', borderBottom: '1px solid var(--border-glass)', margin: '0.5rem 0' }} />

            {/* Soft Constraints */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Soft Constraints (Optimizations)
              </span>

              {/* Teacher Gaps */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Instructor Schedule Gaps</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Empty hour gaps in instructor's daily timeline</div>
                </div>
                <input
                  type="number"
                  value={config.constraintWeights.teacherGaps}
                  onChange={(e) => handleWeightChange('teacherGaps', Number(e.target.value))}
                  className="form-input"
                  style={{ width: '80px', padding: '0.3rem 0.5rem' }}
                />
              </div>

              {/* Subject Clustering */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Subject Clumping</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Non-consecutive multiple occurrences of same course per day</div>
                </div>
                <input
                  type="number"
                  value={config.constraintWeights.subjectClustering}
                  onChange={(e) => handleWeightChange('subjectClustering', Number(e.target.value))}
                  className="form-input"
                  style={{ width: '80px', padding: '0.3rem 0.5rem' }}
                />
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
