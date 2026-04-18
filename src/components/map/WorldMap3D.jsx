import { useEffect, useRef, useMemo, useCallback } from 'react';
import Globe from 'globe.gl';
import { useGame } from '../../context/GameContext';
import { REGIONS } from '../../engine/RegionData';
import { CREW_PER_RIG } from '../../utils/constants';

// Real-world lat/lng for oil regions
const REGION_COORDS = {
  permian:      { lat: 31.5,  lng: -102.0 },
  gulf_mexico:  { lat: 27.0,  lng: -90.0  },
  north_sea:    { lat: 57.5,  lng: 2.0    },
  persian_gulf: { lat: 26.5,  lng: 51.0   },
  siberia:      { lat: 62.0,  lng: 73.0   },
  west_africa:  { lat: 5.0,   lng: 4.0    },
  arctic:       { lat: 71.0,  lng: -40.0  },
  venezuela:    { lat: 8.5,   lng: -65.0  },
  philippines:  { lat: 10.5,  lng: 119.0  },
};

function getPointColor(d) {
  if (d.status === 'threatened') return '#EF4444';
  if (d.status === 'sanctioned') return '#DC2626';
  if (d.owned) return '#F59E0B';
  return '#475569';
}

function buildTooltip(d) {
  const base = `
    font-family: 'JetBrains Mono', monospace;
    padding: 10px 14px;
    border-radius: 2px;
    pointer-events: none;
    min-width: 160px;
    line-height: 1.5;
  `;
  if (d.owned) {
    return `<div style="${base} background: rgba(2,8,23,0.95); border: 1px solid rgba(245,158,11,0.4); box-shadow: 0 4px 20px rgba(0,0,0,0.5);">
      <div style="font-size: 11px; font-weight: 700; color: #F59E0B; letter-spacing: 0.12em; margin-bottom: 6px;">${d.name.toUpperCase()}</div>
      <div style="font-size: 10px; color: #94A3B8; margin-bottom: 2px;">${d.subtitle}</div>
      <div style="height: 1px; background: rgba(245,158,11,0.15); margin: 6px 0;"></div>
      <div style="font-size: 10px; color: #22C55E;">Output: ${d.output} bbl/d</div>
      <div style="font-size: 10px; color: #F59E0B;">Rigs: ${d.rigs}</div>
      <div style="font-size: 10px; color: #E2E8F0;">Crew: ${d.crew}/${d.crewNeeded}</div>
      ${d.status === 'threatened' ? '<div style="font-size: 10px; color: #EF4444; margin-top: 4px; font-weight: 700;">⚠ DISRUPTED</div>' : ''}
    </div>`;
  }
  return `<div style="${base} background: rgba(2,8,23,0.95); border: 1px solid rgba(71,85,105,0.4); box-shadow: 0 4px 20px rgba(0,0,0,0.5);">
    <div style="font-size: 11px; font-weight: 700; color: #94A3B8; letter-spacing: 0.12em; margin-bottom: 6px;">${d.name.toUpperCase()}</div>
    <div style="font-size: 10px; color: #64748B; margin-bottom: 2px;">${d.subtitle}</div>
    <div style="height: 1px; background: rgba(71,85,105,0.2); margin: 6px 0;"></div>
    <div style="font-size: 10px; color: #F59E0B;">Cost: $${d.cost === 0 ? 'FREE' : (d.cost / 1000).toFixed(0) + 'K'}</div>
    <div style="font-size: 10px; color: #E2E8F0;">Yield: ${d.baseYield} bbl/d</div>
    <div style="font-size: 10px; color: ${d.riskColor};">Risk: ${d.riskLevel}</div>
  </div>`;
}

const RISK_COLORS = {
  'Low': '#22C55E',
  'Medium': '#F59E0B',
  'High': '#F97316',
  'Very High': '#EF4444',
  'Extreme': '#DC2626',
};

export default function WorldMap3D() {
  const { state, actions } = useGame();
  const containerRef = useRef(null);
  const globeRef = useRef(null);
  const actionsRef = useRef(actions);
  actionsRef.current = actions;

  // Build points data from current state
  const pointsData = useMemo(() => {
    return Object.entries(REGION_COORDS).map(([id, coords]) => {
      const regionState = state.regions[id];
      const regionDef = REGIONS[id];
      const crewNeeded = (regionState?.rigs || 0) * CREW_PER_RIG;
      const efficiency = crewNeeded > 0 ? Math.min((regionState?.crew || 0) / crewNeeded, 1) : 0;
      const output = regionState?.owned && regionState?.rigs > 0
        ? Math.floor(regionDef.baseYield * regionState.rigs * efficiency * (regionDef.stability / 100))
        : 0;

      return {
        id,
        lat: coords.lat,
        lng: coords.lng,
        name: regionDef?.name || id,
        subtitle: regionDef?.subtitle || '',
        owned: regionState?.owned || false,
        status: regionState?.status || 'locked',
        selected: state.selectedRegionId === id,
        rigs: regionState?.rigs || 0,
        crew: regionState?.crew || 0,
        crewNeeded,
        output,
        cost: regionDef?.cost || 0,
        baseYield: regionDef?.baseYield || 0,
        riskLevel: regionDef?.riskLevel || 'Unknown',
        riskColor: RISK_COLORS[regionDef?.riskLevel] || '#64748B',
        stability: regionDef?.stability || 0,
      };
    });
  }, [state.regions, state.selectedRegionId]);

  // Rings: only producing regions
  const ringsData = useMemo(() => {
    return pointsData.filter(p => p.owned && p.rigs > 0);
  }, [pointsData]);

  // Initialize globe once
  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const globe = Globe()(container)
      .backgroundColor('rgba(2,8,23,0)')
      .showAtmosphere(true)
      .atmosphereColor('#1e40af')
      .atmosphereAltitude(0.18)
      .globeImageUrl('//unpkg.com/three-globe/example/img/earth-night.jpg')
      .bumpImageUrl('//unpkg.com/three-globe/example/img/earth-topology.png')
      .pointOfView({ lat: 25, lng: -20, altitude: 2.5 })
      .width(container.clientWidth)
      .height(container.clientHeight)
      // Points layer
      .pointsMerge(false)
      .pointLat('lat')
      .pointLng('lng')
      .pointColor(d => getPointColor(d))
      .pointAltitude(d => d.selected ? 0.18 : (d.owned ? 0.08 : 0.03))
      .pointRadius(d => d.selected ? 0.7 : (d.owned ? 0.45 : 0.3))
      .pointLabel(d => buildTooltip(d))
      .onPointClick(d => actionsRef.current.selectRegion(d.id))
      // Rings layer
      .ringLat('lat')
      .ringLng('lng')
      .ringColor(() => t => `rgba(245,158,11,${Math.max(0, 1 - t)})`)
      .ringMaxRadius(4)
      .ringPropagationSpeed(1.5)
      .ringRepeatPeriod(2000)
      // Labels layer
      .labelLat('lat')
      .labelLng('lng')
      .labelText(d => d.name.toUpperCase())
      .labelSize(d => d.selected ? 1.2 : 0.7)
      .labelColor(d => d.owned ? 'rgba(245,158,11,0.85)' : 'rgba(148,163,184,0.35)')
      .labelDotRadius(0)
      .labelAltitude(0.015)
      .labelResolution(2);

    // Dim the globe material slightly for darker aesthetic
    const globeMat = globe.globeMaterial();
    globeMat.bumpScale = 8;

    // Controls
    const controls = globe.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.3;
    controls.enableZoom = true;
    controls.minDistance = 140;
    controls.maxDistance = 450;
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.rotateSpeed = 0.5;

    // Resize observer
    const ro = new ResizeObserver(() => {
      if (container) {
        globe.width(container.clientWidth);
        globe.height(container.clientHeight);
      }
    });
    ro.observe(container);

    globeRef.current = globe;

    return () => {
      ro.disconnect();
      globe._destructor?.();
      globeRef.current = null;
    };
  }, []);

  // Update data layers when state changes
  useEffect(() => {
    if (!globeRef.current) return;
    globeRef.current
      .pointsData(pointsData)
      .ringsData(ringsData)
      .labelsData(pointsData);
  }, [pointsData, ringsData]);

  // Focus camera on selected region
  useEffect(() => {
    if (!globeRef.current || !state.selectedRegionId) return;
    const coords = REGION_COORDS[state.selectedRegionId];
    if (!coords) return;

    globeRef.current.pointOfView(
      { lat: coords.lat, lng: coords.lng, altitude: 1.8 },
      1000
    );
    // Pause auto-rotation briefly
    const controls = globeRef.current.controls();
    controls.autoRotate = false;
    const timer = setTimeout(() => { controls.autoRotate = true; }, 6000);
    return () => clearTimeout(timer);
  }, [state.selectedRegionId]);

  return (
    <div className="w-full h-full relative" style={{ background: 'radial-gradient(ellipse at center, #0B1120 0%, #020817 70%)' }}>
      <div ref={containerRef} className="w-full h-full" />
      {/* Legend overlay */}
      <div className="absolute bottom-2 left-2 flex items-center gap-3 text-[8px] font-mono text-navy-500 pointer-events-none select-none">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-amber-500/70" />
          Owned
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-slate-500/50" />
          Locked
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-red-500/70" />
          Disrupted
        </div>
      </div>
    </div>
  );
}
