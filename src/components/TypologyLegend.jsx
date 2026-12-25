import React from 'react';
import { Palette } from 'lucide-react';
import { AVAILABILITY_STATUSES, RESIDENTIAL_TYPES } from '../data/towers';

const COLOR_MODES = [
  { id: 'architectural', label: 'Vista Realista' },
  { id: 'type', label: 'Zonificación' },
  { id: 'status', label: 'Disponibilidad' },
];

export default function TypologyLegend({
  colorMode,
  onChangeColorMode,
  activeTypeFilter,
  onChangeTypeFilter,
}) {
  return (
    <div className="legend-bar">
      <div className="legend-mode-pills">
        <Palette size={13} className="legend-icon" />
        {COLOR_MODES.map((m) => (
          <button
            key={m.id}
            className={`legend-mode-btn ${colorMode === m.id ? 'active' : ''}`}
            onClick={() => onChangeColorMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="legend-divider" />

      {colorMode === 'status' ? (
        <div className="legend-swatches">
          {Object.values(AVAILABILITY_STATUSES).map((st) => (
            <div key={st.id} className="legend-swatch-static">
              <span className="swatch-dot" style={{ backgroundColor: st.color }} />
              <span>{st.label}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="legend-swatches">
          <button
            className={`legend-swatch-btn ${activeTypeFilter === 'all' ? 'active' : ''}`}
            onClick={() => onChangeTypeFilter('all')}
          >
            <span>Todas</span>
          </button>
          {RESIDENTIAL_TYPES.map((type) => {
            const active = activeTypeFilter === type.id;
            return (
              <button
                key={type.id}
                className={`legend-swatch-btn ${active ? 'active' : ''}`}
                onClick={() => onChangeTypeFilter(active ? 'all' : type.id)}
                title={`${type.label} (${type.range}) — ${type.desc}`}
              >
                <span className="swatch-dot" style={{ backgroundColor: type.color }} />
                <span>{type.shortLabel}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
