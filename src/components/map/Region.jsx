import { useState, useCallback } from 'react';
import { CREW_PER_RIG } from '../../utils/constants';

function getRegionColor(regionState, isHovered) {
  if (!regionState.owned) return isHovered ? 'rgba(100,116,139,0.25)' : 'rgba(100,116,139,0.12)';
  if (regionState.status === 'threatened') return isHovered ? 'rgba(239,68,68,0.45)' : 'rgba(239,68,68,0.3)';
  if (regionState.status === 'sanctioned') return isHovered ? 'rgba(220,38,38,0.5)' : 'rgba(220,38,38,0.35)';
  return isHovered ? 'rgba(245,158,11,0.45)' : 'rgba(245,158,11,0.25)';
}

function getStrokeColor(regionState, isSelected) {
  if (isSelected) return '#F59E0B';
  if (!regionState.owned) return 'rgba(100,116,139,0.3)';
  if (regionState.status === 'threatened') return '#EF4444';
  return 'rgba(245,158,11,0.5)';
}

function getStatusDotColor(regionState) {
  if (!regionState.owned) return '#475569';
  if (regionState.status === 'threatened') return '#EF4444';
  return '#22C55E';
}

export default function Region({ regionId, pathData, regionState, regionDef, isSelected, onClick, onHover }) {
  const [hovered, setHovered] = useState(false);

  const fill = getRegionColor(regionState, hovered);
  const stroke = getStrokeColor(regionState, isSelected);
  const dotColor = getStatusDotColor(regionState);

  const crewNeeded = regionState.rigs * CREW_PER_RIG;
  const efficiency = crewNeeded > 0 ? Math.min(regionState.crew / crewNeeded, 1.0) : 0;
  const output = regionState.owned && regionState.rigs > 0
    ? Math.floor(regionDef.baseYield * regionState.rigs * efficiency * (regionDef.stability / 100))
    : 0;

  const handleMouseMove = useCallback((e) => {
    if (onHover) onHover(regionId, { x: e.clientX, y: e.clientY });
  }, [onHover, regionId]);

  const handleMouseEnter = useCallback((e) => {
    setHovered(true);
    if (onHover) onHover(regionId, { x: e.clientX, y: e.clientY });
  }, [onHover, regionId]);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
    if (onHover) onHover(null, null);
  }, [onHover]);

  return (
    <g
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      className="cursor-pointer"
    >
      {/* Region shape */}
      <path
        d={pathData.d}
        fill={fill}
        stroke={stroke}
        strokeWidth={isSelected ? 1.5 : 0.8}
        className={`transition-all duration-200 ${
          regionState.status === 'threatened' ? 'animate-region-pulse' : ''
        }`}
      />

      {/* Status dot */}
      <circle
        cx={pathData.cx}
        cy={pathData.cy}
        r={isSelected ? 3.5 : 2.5}
        fill={dotColor}
        className={regionState.owned && regionState.rigs > 0 ? 'animate-pulse-amber' : ''}
      />

      {/* Rig count + production (if owned and producing) */}
      {regionState.owned && regionState.rigs > 0 && (
        <>
          <text
            x={pathData.cx + 6}
            y={pathData.cy - 2}
            fill="rgba(245,158,11,0.8)"
            fontSize="7"
            fontFamily="JetBrains Mono, monospace"
            dominantBaseline="middle"
          >
            {regionState.rigs}x
          </text>
          <text
            x={pathData.cx + 6}
            y={pathData.cy + 7}
            fill="rgba(34,197,94,0.6)"
            fontSize="6"
            fontFamily="JetBrains Mono, monospace"
            dominantBaseline="middle"
          >
            {output}/d
          </text>
        </>
      )}

      {/* Label */}
      <text
        x={pathData.labelX}
        y={pathData.labelY}
        fill={regionState.owned ? 'rgba(245,158,11,0.8)' : 'rgba(148,163,184,0.5)'}
        fontSize={isSelected ? 8 : 7}
        fontFamily="JetBrains Mono, monospace"
        textAnchor="middle"
        fontWeight={isSelected ? 'bold' : 'normal'}
      >
        {regionDef.name.toUpperCase()}
      </text>

      {/* Selection highlight ring */}
      {isSelected && (
        <circle
          cx={pathData.cx}
          cy={pathData.cy}
          r={16}
          fill="none"
          stroke="rgba(245,158,11,0.25)"
          strokeWidth="0.5"
          strokeDasharray="3 2"
        />
      )}
    </g>
  );
}
