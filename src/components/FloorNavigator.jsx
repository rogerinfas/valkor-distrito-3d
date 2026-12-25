import React, { useEffect, useRef } from 'react';
import { DoorOpen, Layers, X } from 'lucide-react';
import { formatUSD } from '../data/towers';

export default function FloorNavigator({
  tower,
  floors,
  selectedFloor,
  hoveredFloor,
  onSelectFloor,
  onHoverFloor,
  onOpenInterior,
}) {
  const activeBtnRef = useRef(null);

  useEffect(() => {
    if (activeBtnRef.current) {
      activeBtnRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedFloor]);

  if (!tower || !floors.length) return null;

  const currentFloorObj = floors.find((f) => f.floor === selectedFloor) || null;
  const descFloors = [...floors].reverse();

  return (
    <>
      {/* Sleek vertical floor rail inside viewport */}
      <div className="floor-rail" aria-label="Selector de pisos">
        <div className="floor-rail-header">
          <Layers size={12} />
          <span>PISOS</span>
        </div>

        <div className="floor-rail-list">
          {descFloors.map((f) => {
            const isSelected = f.floor === selectedFloor;
            const isHovered = f.floor === hoveredFloor;
            const dotColor =
              f.availableCount > 0
                ? '#1F805E'
                : f.reservedCount > 0
                  ? '#C27423'
                  : '#8C95A6';

            return (
              <button
                key={f.floor}
                ref={isSelected ? activeBtnRef : null}
                className={`floor-rail-btn ${isSelected ? 'active' : ''} ${isHovered ? 'hovered' : ''} ${f.isPenthouse ? 'penthouse' : ''}`}
                onClick={() => onSelectFloor(isSelected ? null : f.floor)}
                onMouseEnter={() => onHoverFloor(f.floor)}
                onMouseLeave={() => onHoverFloor(null)}
                title={`${f.label} · ${f.availableCount} disp. · Desde ${formatUSD(f.minPrice)}`}
              >
                <span className="floor-rail-num mono">{f.shortLabel}</span>
                <span className="floor-dot" style={{ backgroundColor: dotColor }} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating action bar when a specific floor is focused in 3D */}
      {currentFloorObj && (
        <div className="floor-action-pill">
          <div className="floor-action-info">
            <span className="floor-pill-badge mono">{currentFloorObj.label}</span>
            <span className="floor-pill-meta">
              <strong>{currentFloorObj.availableCount} disp.</strong> · Desde{' '}
              <span className="mono">{formatUSD(currentFloorObj.minPrice)}</span>
            </span>
          </div>

          <div className="floor-action-btns">
            <button
              className="btn-floor-interior"
              onClick={() => onOpenInterior(currentFloorObj.floor, 'dollhouse')}
            >
              <DoorOpen size={14} />
              <span>Ver distribución por dentro</span>
            </button>
            <button
              className="btn-floor-clear"
              onClick={() => onSelectFloor(null)}
              title="Volver a vista completa de la torre"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
