import { useState, useCallback } from 'react';
import { useGame } from '../../context/GameContext';
import { REGIONS } from '../../engine/RegionData';
import { regionPaths, continentPaths, gridLines } from '../../utils/regionPaths';
import Region from './Region';
import MapTooltip from './MapTooltip';

export default function WorldMap() {
  const { state, actions } = useGame();
  const [tooltip, setTooltip] = useState(null);

  const handleRegionHover = useCallback((regionId, mousePos) => {
    setTooltip(regionId ? { regionId, mousePos } : null);
  }, []);

  return (
    <div className="w-full h-full relative bg-navy-950">
      <svg
        viewBox="0 0 1000 500"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full"
        onMouseLeave={() => setTooltip(null)}
      >
        {/* Grid lines */}
        {gridLines.horizontal.map((y, i) => (
          <line key={`h${i}`} x1="0" y1={y} x2="1000" y2={y} stroke="rgba(245,158,11,0.04)" strokeWidth="0.5" />
        ))}
        {gridLines.vertical.map((x, i) => (
          <line key={`v${i}`} x1={x} y1="0" x2={x} y2="500" stroke="rgba(245,158,11,0.04)" strokeWidth="0.5" />
        ))}

        {/* Continent silhouettes */}
        {continentPaths.map((d, i) => (
          <path key={`c${i}`} d={d} fill="#0B1120" stroke="rgba(100,116,139,0.15)" strokeWidth="0.5" />
        ))}

        {/* Regions */}
        {Object.entries(regionPaths).map(([regionId, pathData]) => {
          const regionState = state.regions[regionId];
          const regionDef = REGIONS[regionId];
          const isSelected = state.selectedRegionId === regionId;
          return (
            <Region
              key={regionId}
              regionId={regionId}
              pathData={pathData}
              regionState={regionState}
              regionDef={regionDef}
              isSelected={isSelected}
              onClick={() => actions.selectRegion(regionId)}
              onHover={handleRegionHover}
            />
          );
        })}
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <MapTooltip
          regionId={tooltip.regionId}
          regionState={state.regions[tooltip.regionId]}
          mousePos={tooltip.mousePos}
        />
      )}

      {/* Map legend */}
      <div className="absolute bottom-2 left-2 flex items-center gap-3 text-[8px] font-mono text-navy-500">
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-amber-500/25 border border-amber-500/50" />Owned</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-slate-500/12 border border-slate-500/30" />Locked</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-red-500/30 border border-red-500/50" />Disrupted</div>
        <span className="text-navy-600">SPACE=pause 1/2/3=speed</span>
      </div>
    </div>
  );
}
