import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Compass,
  DoorOpen,
  Layers,
  Maximize2,
  TrendingUp,
} from 'lucide-react';
import { UNIT_STATUS } from '../data/floors';
import {
  AVAILABILITY_STATUSES,
  PROJECT_META,
  RESIDENTIAL_TYPES,
  RESIDENTIAL_TYPE_MAP,
  TOWERS,
  UNIT_TYPOLOGIES,
  formatUSD,
} from '../data/towers';

function FloorplanBlueprint({ typologyId, accentColor }) {
  return (
    <div className="blueprint-box">
      <svg viewBox="0 0 260 116" className="blueprint-svg" aria-label="Plano arquitectónico">
        <rect
          x="10"
          y="10"
          width="240"
          height="96"
          rx="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          opacity="0.7"
        />
        <rect x="10" y="10" width="240" height="20" fill={accentColor} opacity="0.14" />
        <line
          x1="10"
          y1="30"
          x2="250"
          y2="30"
          stroke={accentColor}
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <text x="130" y="23" textAnchor="middle" className="bp-label">
          TERRAZA PANORÁMICA
        </text>

        {typologyId === 'exec' && (
          <>
            <line x1="125" y1="30" x2="125" y2="106" stroke="currentColor" strokeWidth="1.1" opacity="0.45" />
            <line x1="125" y1="68" x2="250" y2="68" stroke="currentColor" strokeWidth="1" opacity="0.35" />
            <text x="68" y="70" textAnchor="middle" className="bp-room">LIVING · COCINA</text>
            <text x="188" y="53" textAnchor="middle" className="bp-room">SUITE PRINCIPAL</text>
            <text x="188" y="90" textAnchor="middle" className="bp-room">BAÑO &amp; CLOSET</text>
          </>
        )}

        {typologyId === 'res' && (
          <>
            <line x1="88" y1="30" x2="88" y2="106" stroke="currentColor" strokeWidth="1.1" opacity="0.45" />
            <line x1="172" y1="30" x2="172" y2="106" stroke="currentColor" strokeWidth="1.1" opacity="0.45" />
            <line x1="172" y1="68" x2="250" y2="68" stroke="currentColor" strokeWidth="1" opacity="0.35" />
            <text x="49" y="71" textAnchor="middle" className="bp-room">MASTER</text>
            <text x="130" y="71" textAnchor="middle" className="bp-room">SALÓN</text>
            <text x="211" y="53" textAnchor="middle" className="bp-room">DORM. 2</text>
            <text x="211" y="91" textAnchor="middle" className="bp-room">COCINA</text>
          </>
        )}

        {typologyId === 'ph' && (
          <>
            <line x1="78" y1="30" x2="78" y2="106" stroke="currentColor" strokeWidth="1.1" opacity="0.45" />
            <line x1="168" y1="30" x2="168" y2="106" stroke="currentColor" strokeWidth="1.1" opacity="0.45" />
            <line x1="78" y1="70" x2="168" y2="70" stroke="currentColor" strokeWidth="1" opacity="0.35" />
            <line x1="168" y1="68" x2="250" y2="68" stroke="currentColor" strokeWidth="1" opacity="0.35" />
            <text x="44" y="71" textAnchor="middle" className="bp-room">MASTER</text>
            <text x="123" y="53" textAnchor="middle" className="bp-room">GRAN SALÓN</text>
            <text x="123" y="91" textAnchor="middle" className="bp-room">COMEDOR</text>
            <text x="209" y="53" textAnchor="middle" className="bp-room">SUITES 2·3</text>
            <text x="209" y="91" textAnchor="middle" className="bp-room">CHEF BAR</text>
          </>
        )}
      </svg>
    </div>
  );
}

export default function TowerInspector({
  selectedTower,
  selectedFloorData,
  layoutMode,
  onToggleSolo,
  onOpenInquiry,
  onSelectTower,
  onSelectFloor,
  onOpenInterior,
  onChangeTypeFilter,
}) {
  const [selectedTypology, setSelectedTypology] = useState(UNIT_TYPOLOGIES[1].id);

  if (!selectedTower) {
    const totalUnits = TOWERS.reduce((acc, t) => acc + t.unitsTotal, 0);
    const availUnits = TOWERS.reduce((acc, t) => acc + t.unitsAvailable, 0);

    return (
      <aside className="panel panel-right">
        <div className="inspector-scroll">
          <div className="eyebrow">PROYECTO INTEGRAL · SAN ISIDRO</div>
          <h2 className="dossier-title">{PROJECT_META.brand} Distrito</h2>
          <p className="dossier-desc">
            Nuevo polo residencial y corporativo de 10 torres rodeadas de áreas verdes privadas,
            bulevar peatonal con espejo de agua y financiamiento directo con respaldo fiduciario.
          </p>

          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">INVERSIÓN DESDE</div>
              <div className="kpi-value mono">$245K</div>
              <div className="kpi-sub">Cuota inicial 20%</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">DISPONIBILIDAD</div>
              <div className="kpi-value mono">{availUnits}</div>
              <div className="kpi-sub">de {totalUnits} unidades</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">ÁREA DE PARQUE</div>
              <div className="kpi-value mono">18,400 m²</div>
              <div className="kpi-sub">Bulevar y jardines</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">RENTABILIDAD</div>
              <div className="kpi-value mono accent">8.6%</div>
              <div className="kpi-sub">ROI anual est. USD</div>
            </div>
          </div>

          <div className="section-block">
            <div className="section-label">LÍNEAS RESIDENCIALES DEL PROYECTO</div>
            <div className="palette-breakdown">
              {RESIDENTIAL_TYPES.map((type) => (
                <button
                  key={type.id}
                  className="palette-row"
                  onClick={() => onChangeTypeFilter(type.id)}
                >
                  <div className="palette-row-left">
                    <span className="palette-chip-color" style={{ backgroundColor: type.color }} />
                    <div>
                      <div className="palette-row-name">{type.label}</div>
                      <div className="palette-row-sub">{type.desc}</div>
                    </div>
                  </div>
                  <span className="palette-row-range mono">{type.range}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="section-block">
            <div className="section-label">TORRE INSIGNIA</div>
            <button className="flagship-card" onClick={() => onSelectTower('tower-10')}>
              <div>
                <div className="flagship-tag">FLAGSHIP · 29 PISOS</div>
                <div className="flagship-name">Torre X · Sovereign</div>
                <div className="flagship-meta mono">Desde $790,000 · Entrega Q4 2029</div>
              </div>
              <ArrowUpRight size={18} />
            </button>
          </div>

          <div className="section-block">
            <div className="section-label">RESPALDO &amp; ENTREGAS</div>
            <div className="spec-list">
              <div className="spec-row">
                <span>Certificación</span>
                <span>{PROJECT_META.certification}</span>
              </div>
              <div className="spec-row">
                <span>Superficie Total</span>
                <span className="mono">{PROJECT_META.totalLandArea}</span>
              </div>
              <div className="spec-row">
                <span>Cronograma</span>
                <span className="mono">{PROJECT_META.deliveryRange}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="inspector-cta">
          <button className="btn-primary" onClick={() => onOpenInquiry(null)}>
            <span>Agendar Presentación Comercial</span>
            <ArrowUpRight size={16} />
          </button>
        </div>
      </aside>
    );
  }

  const typeObj = RESIDENTIAL_TYPE_MAP[selectedTower.typeId];
  const statusObj = AVAILABILITY_STATUSES[selectedTower.statusId];
  const typo =
    UNIT_TYPOLOGIES.find((u) => u.id === selectedTypology) || UNIT_TYPOLOGIES[0];
  const estimatedPrice = Math.round(selectedTower.priceFrom * typo.mult);
  const downPayment = Math.round(estimatedPrice * 0.2);

  return (
    <aside className="panel panel-right">
      <div className="inspector-scroll">
        <div className="dossier-header-row">
          <span className="type-badge-lg" style={{ color: typeObj?.color }}>
            <span className="swatch-dot" style={{ backgroundColor: typeObj?.color }} />
            <span>{selectedTower.tier}</span>
          </span>
          <span
            className="status-pill-inline"
            style={{
              color: statusObj?.color,
              backgroundColor: `${statusObj?.color}18`,
              borderColor: `${statusObj?.color}38`,
            }}
          >
            {selectedTower.status}
          </span>
        </div>

        <h2 className="dossier-title">{selectedTower.name}</h2>
        <p className="dossier-desc">{selectedTower.description}</p>

        {/* Focused Floor Quick Card OR Prompt to Pick a Floor */}
        {selectedFloorData ? (
          <div className="focused-floor-card">
            <div className="focused-floor-head">
              <div>
                <div className="eyebrow">PISO ENFOCADO</div>
                <div className="focused-floor-title">{selectedFloorData.label}</div>
              </div>
              <span className="mono focused-floor-elev">
                +{selectedFloorData.elevation} m
              </span>
            </div>

            <div className="focused-floor-units">
              {selectedFloorData.units.map((u) => {
                const uSt = UNIT_STATUS[u.status];
                return (
                  <button
                    key={u.id}
                    className="mini-unit-chip"
                    onClick={() => onOpenInterior(selectedFloorData.floor, 'dollhouse')}
                  >
                    <span className="swatch-dot-sm" style={{ backgroundColor: uSt.color }} />
                    <span className="mono">{u.code}</span>
                    <span className="mini-unit-area">{u.totalArea}m²</span>
                  </button>
                );
              })}
            </div>

            <div className="focused-floor-actions">
              <button
                className="btn-primary-sm"
                onClick={() => onOpenInterior(selectedFloorData.floor, 'dollhouse')}
              >
                <DoorOpen size={14} />
                <span>Ver interior 3D + Plano 2D</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="floor-tip-banner">
            <Layers size={15} />
            <div>
              <strong>Exploración Piso por Piso</strong>
              <span>
                Haz clic sobre cualquier piso en la fachada 3D o usa la barra lateral para inspeccionar su distribución interior.
              </span>
            </div>
            <button
              className="btn-tip-open"
              onClick={() => onSelectFloor(Math.min(selectedTower.floors, Math.ceil(selectedTower.floors * 0.6)))}
            >
              Ver piso
            </button>
          </div>
        )}

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">ALTURA &amp; NIVELES</div>
            <div className="kpi-value mono">{selectedTower.floors} Pisos</div>
            <div className="kpi-sub">{selectedTower.height.toFixed(1)} m de altura</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">UNIDADES</div>
            <div className="kpi-value mono">{selectedTower.unitsAvailable}</div>
            <div className="kpi-sub">de {selectedTower.unitsTotal} disponibles</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">PRECIO / M²</div>
            <div className="kpi-value mono">{formatUSD(selectedTower.pricePerSqm)}</div>
            <div className="kpi-sub">Entrega {selectedTower.delivery}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">ROI ANUAL EST.</div>
            <div className="kpi-value mono accent">{selectedTower.roi}</div>
            <div className="kpi-sub">{selectedTower.orientation}</div>
          </div>
        </div>

        <div className="section-block">
          <div className="section-label">TIPOLOGÍAS &amp; PLANO REFERENCIAL</div>
          <div className="typology-tabs">
            {UNIT_TYPOLOGIES.map((u) => (
              <button
                key={u.id}
                className={`typo-tab ${selectedTypology === u.id ? 'active' : ''}`}
                onClick={() => setSelectedTypology(u.id)}
              >
                <span className="typo-beds">{u.beds}</span>
                <span className="typo-area mono">{u.area} m²</span>
              </button>
            ))}
          </div>

          <FloorplanBlueprint
            typologyId={selectedTypology}
            accentColor={typeObj?.color || '#a5803f'}
          />

          <div className="quote-box">
            <div>
              <div className="quote-label">
                {typo.label} · {typo.baths} · Terraza {typo.terrace}
              </div>
              <div className="quote-price mono">{formatUSD(estimatedPrice)}</div>
            </div>
            <div className="quote-roi">
              <TrendingUp size={14} />
              <span className="mono">Inicial {formatUSD(downPayment)}</span>
            </div>
          </div>
        </div>

        <div className="section-block">
          <div className="section-label">AMENITIES EXCLUSIVOS</div>
          <div className="amenities-grid">
            {selectedTower.amenities.map((a) => (
              <div key={a} className="amenity-pill">
                <CheckCircle2 size={13} />
                <span>{a}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="section-block">
          <div className="section-label">FICHA ARQUITECTÓNICA</div>
          <div className="spec-list">
            <div className="spec-row">
              <span>Orientación</span>
              <span>{selectedTower.orientation}</span>
            </div>
            <div className="spec-row">
              <span>Área Techada</span>
              <span className="mono">{selectedTower.builtArea.toLocaleString('en-US')} m²</span>
            </div>
            <div className="spec-row">
              <span>Estacionamientos</span>
              <span className="mono">{selectedTower.parkingSpots} plazas</span>
            </div>
            <div className="spec-row">
              <span>Entrega Estimada</span>
              <span className="mono">{selectedTower.delivery}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="inspector-cta">
        <button
          className={`btn-secondary ${layoutMode === 'solo' ? 'active' : ''}`}
          onClick={onToggleSolo}
        >
          {layoutMode === 'solo' ? <Compass size={15} /> : <Maximize2 size={15} />}
          <span>{layoutMode === 'solo' ? 'Volver al Masterplan' : 'Ver Torre 360°'}</span>
        </button>
        <button className="btn-primary" onClick={() => onOpenInquiry(selectedTower)}>
          <span>Cotizar / Agendar Visita</span>
          <ArrowUpRight size={16} />
        </button>
      </div>
    </aside>
  );
}
