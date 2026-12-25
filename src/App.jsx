import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Camera,
  Eye,
  LayoutGrid,
  Layers,
  Moon,
  Orbit,
  PanelLeftClose,
  PanelLeftOpen,
  PhoneCall,
  RotateCw,
  Sun,
  Sunset,
} from 'lucide-react';
import RealEstateScene from './components/RealEstateScene';
import TowerSidebar from './components/TowerSidebar';
import TowerInspector from './components/TowerInspector';
import TypologyLegend from './components/TypologyLegend';
import FloorNavigator from './components/FloorNavigator';
import FloorInteriorModal from './components/FloorInteriorModal';
import InquiryModal from './components/InquiryModal';
import { PROJECT_META, TOWERS } from './data/towers';
import { getTowerFloors } from './data/floors';

export default function App() {
  const [theme, setTheme] = useState('light'); // 'light' | 'dark'
  const [selectedTowerId, setSelectedTowerId] = useState(null);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [hoveredFloor, setHoveredFloor] = useState(null);
  const [interiorModal, setInteriorModal] = useState({ open: false, floor: null, mode: 'dollhouse' });
  const [layoutMode, setLayoutMode] = useState('masterplan'); // 'masterplan' | 'array' | 'solo'
  const [lightingPreset, setLightingPreset] = useState('day'); // 'day' | 'dusk' | 'night'
  const [colorMode, setColorMode] = useState('architectural'); // 'architectural' | 'type' | 'status'
  const [activeTypeFilter, setActiveTypeFilter] = useState('all');
  const [autoRotate, setAutoRotate] = useState(false);
  const [panelsVisible, setPanelsVisible] = useState(true);
  const [cameraCommand, setCameraCommand] = useState(null);
  const [inquiryModal, setInquiryModal] = useState({
    open: false,
    tower: null,
    floorData: null,
    unit: null,
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const selectedTower = useMemo(
    () => TOWERS.find((t) => t.id === selectedTowerId) || null,
    [selectedTowerId]
  );

  const towerFloors = useMemo(
    () => (selectedTower ? getTowerFloors(selectedTower) : []),
    [selectedTower]
  );

  const selectedFloorData = useMemo(
    () => towerFloors.find((f) => f.floor === selectedFloor) || null,
    [towerFloors, selectedFloor]
  );

  const handleToggleTheme = (nextTheme) => {
    setTheme(nextTheme);
    setLightingPreset(nextTheme === 'light' ? 'day' : 'night');
  };

  const handleSelectTower = (id) => {
    setSelectedTowerId(id);
    setSelectedFloor(null);
    setHoveredFloor(null);
    setInteriorModal({ open: false, floor: null, mode: 'dollhouse' });
    if (!id && layoutMode === 'solo') {
      setLayoutMode('masterplan');
    }
  };

  const handleLayoutChange = (mode) => {
    if (mode === 'solo' && !selectedTowerId) {
      setSelectedTowerId('tower-10');
    }
    setLayoutMode(mode);
  };

  const handleToggleSolo = () => {
    if (layoutMode === 'solo') {
      setLayoutMode('masterplan');
    } else {
      if (!selectedTowerId) setSelectedTowerId('tower-10');
      setLayoutMode('solo');
    }
  };

  const handleOpenInterior = (floorNum, mode = 'dollhouse') => {
    setSelectedFloor(floorNum);
    setInteriorModal({ open: true, floor: floorNum, mode });
  };

  const triggerCamera = (preset) => {
    setCameraCommand({ preset, ts: Date.now() });
  };

  return (
    <div className="app-shell">
      <RealEstateScene
        selectedTowerId={selectedTowerId}
        onSelectTower={handleSelectTower}
        selectedFloor={selectedFloor}
        hoveredFloor={hoveredFloor}
        onSelectFloor={setSelectedFloor}
        onHoverFloor={setHoveredFloor}
        layoutMode={layoutMode}
        lightingPreset={lightingPreset}
        colorMode={colorMode}
        activeTypeFilter={activeTypeFilter}
        cameraCommand={cameraCommand}
        autoRotate={autoRotate}
      />

      {/* Top Commercial Navigation Bar */}
      <header className="topbar">
        <div className="brand-lockup" onClick={() => handleSelectTower(null)}>
          <div className="brand-mark">
            <Building2 size={17} />
          </div>
          <div>
            <div className="brand-name">{PROJECT_META.brand}</div>
            <div className="brand-sub">{PROJECT_META.subtitle}</div>
          </div>
        </div>

        <nav className="segmented-control" aria-label="Vista del proyecto">
          <button
            className={layoutMode === 'masterplan' ? 'active' : ''}
            onClick={() => handleLayoutChange('masterplan')}
          >
            <Layers size={14} />
            <span>Masterplan</span>
          </button>
          <button
            className={layoutMode === 'array' ? 'active' : ''}
            onClick={() => handleLayoutChange('array')}
          >
            <LayoutGrid size={14} />
            <span>Vista Lineal</span>
          </button>
          <button
            className={layoutMode === 'solo' ? 'active' : ''}
            onClick={() => handleLayoutChange('solo')}
          >
            <Orbit size={14} />
            <span>Torre 360°</span>
          </button>
        </nav>

        <div className="topbar-actions">
          <div className="theme-switch" role="group" aria-label="Tema de interfaz">
            <button
              className={theme === 'light' ? 'active' : ''}
              onClick={() => handleToggleTheme('light')}
              title="Modo Claro"
            >
              <Sun size={13} />
              <span>Claro</span>
            </button>
            <button
              className={theme === 'dark' ? 'active' : ''}
              onClick={() => handleToggleTheme('dark')}
              title="Modo Oscuro"
            >
              <Moon size={13} />
              <span>Oscuro</span>
            </button>
          </div>

          <button
            className="icon-pill-btn"
            onClick={() => setPanelsVisible((v) => !v)}
            title={panelsVisible ? 'Pantalla completa 3D' : 'Mostrar paneles'}
          >
            {panelsVisible ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
          </button>

          <button
            className="btn-accent-outline"
            onClick={() =>
              setInquiryModal({ open: true, tower: selectedTower, floorData: selectedFloorData, unit: null })
            }
          >
            <PhoneCall size={14} />
            <span>Agendar Visita</span>
          </button>
        </div>
      </header>

      {/* Floating Commercial Layer & Residential Type Bar */}
      <TypologyLegend
        colorMode={colorMode}
        onChangeColorMode={setColorMode}
        activeTypeFilter={activeTypeFilter}
        onChangeTypeFilter={setActiveTypeFilter}
      />

      {/* Floor-by-Floor Vertical Selector Rail & Action Pill when a Tower is Focused */}
      {selectedTower && (
        <FloorNavigator
          tower={selectedTower}
          floors={towerFloors}
          selectedFloor={selectedFloor}
          hoveredFloor={hoveredFloor}
          onSelectFloor={setSelectedFloor}
          onHoverFloor={setHoveredFloor}
          onOpenInterior={handleOpenInterior}
        />
      )}

      {panelsVisible && (
        <>
          <TowerSidebar
            selectedTowerId={selectedTowerId}
            onSelectTower={handleSelectTower}
            activeTypeFilter={activeTypeFilter}
            onChangeTypeFilter={setActiveTypeFilter}
          />
          <TowerInspector
            selectedTower={selectedTower}
            selectedFloorData={selectedFloorData}
            layoutMode={layoutMode}
            onToggleSolo={handleToggleSolo}
            onSelectTower={handleSelectTower}
            onSelectFloor={setSelectedFloor}
            onOpenInterior={handleOpenInterior}
            onChangeTypeFilter={setActiveTypeFilter}
            onOpenInquiry={(tower) =>
              setInquiryModal({ open: true, tower, floorData: selectedFloorData, unit: null })
            }
          />
        </>
      )}

      {/* Bottom Floating Commercial 3D Controls */}
      <div className="bottom-dock">
        <div className="dock-group">
          <span className="dock-label">AMBIENTE</span>
          <button
            className={`dock-btn ${lightingPreset === 'day' ? 'active' : ''}`}
            onClick={() => setLightingPreset('day')}
          >
            <Sun size={14} />
            <span>Día</span>
          </button>
          <button
            className={`dock-btn ${lightingPreset === 'dusk' ? 'active' : ''}`}
            onClick={() => setLightingPreset('dusk')}
          >
            <Sunset size={14} />
            <span>Atardecer</span>
          </button>
          <button
            className={`dock-btn ${lightingPreset === 'night' ? 'active' : ''}`}
            onClick={() => setLightingPreset('night')}
          >
            <Moon size={14} />
            <span>Noche</span>
          </button>
        </div>

        <div className="dock-divider" />

        <div className="dock-group">
          <span className="dock-label">VISTAS</span>
          <button className="dock-btn" onClick={() => triggerCamera('masterplan')}>
            <Camera size={14} />
            <span>General</span>
          </button>
          <button className="dock-btn" onClick={() => triggerCamera('aerial')}>
            <Eye size={14} />
            <span>Aérea</span>
          </button>
          <button className="dock-btn" onClick={() => triggerCamera('street')}>
            <Building2 size={14} />
            <span>Bulevar</span>
          </button>
        </div>

        <div className="dock-divider" />

        <div className="dock-group">
          <button
            className={`dock-btn ${autoRotate ? 'active' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
          >
            <RotateCw size={14} />
            <span>Tour 360°</span>
          </button>
        </div>
      </div>

      {/* 3D Dollhouse + Interactive 2D Floorplan Modal */}
      <FloorInteriorModal
        isOpen={interiorModal.open}
        tower={selectedTower}
        floors={towerFloors}
        floorNum={interiorModal.floor || selectedFloor || 1}
        initialMode={interiorModal.mode}
        theme={theme}
        onChangeFloor={(f) => {
          setSelectedFloor(f);
          setInteriorModal((prev) => ({ ...prev, floor: f }));
        }}
        onClose={() => setInteriorModal((prev) => ({ ...prev, open: false }))}
        onInquireUnit={(tower, floorData, unit) => {
          setInteriorModal((prev) => ({ ...prev, open: false }));
          setInquiryModal({ open: true, tower, floorData, unit });
        }}
      />

      <InquiryModal
        isOpen={inquiryModal.open}
        tower={inquiryModal.tower}
        floorData={inquiryModal.floorData}
        unit={inquiryModal.unit}
        onClose={() => setInquiryModal({ open: false, tower: null, floorData: null, unit: null })}
      />
    </div>
  );
}
