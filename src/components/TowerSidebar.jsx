import React from 'react';
import { ShieldCheck, Layers, ChevronRight } from 'lucide-react';
import {
  AVAILABILITY_STATUSES,
  PROJECT_META,
  RESIDENTIAL_TYPES,
  RESIDENTIAL_TYPE_MAP,
  TOWERS,
  formatUSD,
} from '../data/towers';

export default function TowerSidebar({
  selectedTowerId,
  onSelectTower,
  activeTypeFilter,
  onChangeTypeFilter,
}) {
  const filtered = TOWERS.filter((t) => {
    if (!activeTypeFilter || activeTypeFilter === 'all') return true;
    return t.typeId === activeTypeFilter;
  });

  return (
    <aside className="panel panel-left">
      <div className="panel-header">
        <div>
          <div className="eyebrow">CATÁLOGO INMOBILIARIO</div>
          <h2 className="panel-title">Torres Disponibles</h2>
        </div>
        <button
          className={`overview-btn ${!selectedTowerId ? 'active' : ''}`}
          onClick={() => onSelectTower(null)}
          title="Ver Masterplan Completo"
        >
          <Layers size={13} />
          <span>General</span>
        </button>
      </div>

      <div className="type-filter-grid">
        <button
          className={`type-chip ${activeTypeFilter === 'all' ? 'active' : ''}`}
          onClick={() => onChangeTypeFilter('all')}
        >
          <span>Todas (10)</span>
        </button>
        {RESIDENTIAL_TYPES.map((t) => {
          const active = activeTypeFilter === t.id;
          return (
            <button
              key={t.id}
              className={`type-chip ${active ? 'active' : ''}`}
              onClick={() => onChangeTypeFilter(active ? 'all' : t.id)}
              style={
                active
                  ? { borderColor: t.color, backgroundColor: `${t.color}20` }
                  : undefined
              }
            >
              <span className="swatch-dot" style={{ backgroundColor: t.color }} />
              <span>{t.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="tower-list">
        {filtered.map((tower) => {
          const active = tower.id === selectedTowerId;
          const typeObj = RESIDENTIAL_TYPE_MAP[tower.typeId];
          const statusObj = AVAILABILITY_STATUSES[tower.statusId];

          return (
            <button
              key={tower.id}
              className={`tower-item ${active ? 'active' : ''}`}
              onClick={() => onSelectTower(tower.id)}
              style={{ '--tower-accent': typeObj?.color || '#a5803f' }}
            >
              <span
                className="tower-accent-bar"
                style={{ backgroundColor: typeObj?.color || '#a5803f' }}
              />

              <div className="tower-item-body">
                <div className="tower-item-top">
                  <div className="tower-item-id">
                    <span className="tower-code mono">{tower.code}</span>
                    <span className="tower-name">
                      {tower.name.replace(/^Torre [IVX]+ · /, '')}
                    </span>
                  </div>
                  <span
                    className="status-pill-inline"
                    style={{
                      color: statusObj?.color,
                      backgroundColor: `${statusObj?.color}18`,
                      borderColor: `${statusObj?.color}38`,
                    }}
                  >
                    {tower.status}
                  </span>
                </div>

                <div className="tower-type-row">
                  <span
                    className="swatch-dot-sm"
                    style={{ backgroundColor: typeObj?.color }}
                  />
                  <span>{typeObj?.label}</span>
                </div>

                <div className="tower-item-bottom">
                  <div className="tower-specs mono">
                    <span>{tower.floors} pisos</span>
                    <span>·</span>
                    <span>{tower.unitsAvailable} disp.</span>
                  </div>
                  <div className="tower-price">
                    <span className="mono">{formatUSD(tower.priceFrom)}</span>
                    <ChevronRight size={13} className="chevron" />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="panel-footer-note">
        <ShieldCheck size={14} />
        <span>{PROJECT_META.certification}</span>
      </div>
    </aside>
  );
}
