import React, { memo } from 'react';
import { useT } from '../i18n/index.jsx';

function Shape({ shape, color, size: s }) {
  switch (shape) {
    case 'sphere':
      return (
        <div style={{
          width: '72%', height: '72%', borderRadius: '50%', background: color,
          boxShadow: 'inset -4px -4px 8px rgba(0,0,0,0.3), inset 4px 4px 8px rgba(255,255,255,0.2)',
        }} />
      );
    case 'cube':
      return (
        <div style={{
          width: '68%', height: '68%', borderRadius: '18%', background: color,
          boxShadow: 'inset -3px -3px 6px rgba(0,0,0,0.3), inset 3px 3px 6px rgba(255,255,255,0.18)',
        }} />
      );
    case 'pyramid': {
      const tip = Math.round(s * 0.34);
      return (
        <div style={{
          width: 0, height: 0,
          borderLeft: `${tip}px solid transparent`,
          borderRight: `${tip}px solid transparent`,
          borderBottom: `${Math.round(s * 0.58)}px solid ${color}`,
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
        }} />
      );
    }
    case 'crystal': {
      const cs = Math.round(s * 0.52);
      return (
        <div style={{
          width: cs, height: cs, background: color, transform: 'rotate(45deg)',
          boxShadow: 'inset -3px -3px 6px rgba(0,0,0,0.3), inset 3px 3px 6px rgba(255,255,255,0.2)',
        }} />
      );
    }
    case 'star': {
      const sz = Math.round(s * 0.72);
      return (
        <div style={{
          width: sz, height: sz, background: color,
          clipPath: 'polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)',
          filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.4))',
        }} />
      );
    }
    case 'ring': {
      const sz = Math.round(s * 0.70), bw = Math.max(4, Math.round(s * 0.16));
      return (
        <div style={{
          width: sz, height: sz, borderRadius: '50%',
          border: `${bw}px solid ${color}`,
          boxShadow: `0 0 6px ${color}80, inset 0 0 4px rgba(0,0,0,0.3)`,
        }} />
      );
    }
    default: return null;
  }
}

function Cell({ cell, r, c, size, selected, exploding, orphaned, bombMode, onClick }) {
  const t = useT();
  const shapeName = cell ? (t(cell.shape) || cell.shape) : '';
  const lockSize  = Math.max(10, Math.round(size * 0.28));

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={
        cell
          ? t('cellLabel', { shape: shapeName, r: r + 1, c: c + 1 }) +
            (orphaned ? ` (${t('cellLocked')})` : '')
          : t('cellEmpty')
      }
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') { onClick(); e.preventDefault(); }
      }}
      className={`
        transition-transform duration-150
        ${selected ? 'scale-105' : (!orphaned ? 'hover:scale-105' : '')}
        ${exploding ? 'animate-ping' : ''}
      `}
      style={{
        width: size, height: size,
        borderRadius: Math.round(size * 0.18),
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
        backgroundColor: exploding ? '#fbbf24' : '#0b1120',
        boxShadow: selected ? '0 0 7px rgba(250,204,21,0.4)' : '0 2px 4px rgba(0,0,0,0.5)',
        opacity: orphaned ? 0.35 : 1,
        cursor: bombMode && cell ? 'crosshair' : 'pointer',
        outline: bombMode && cell ? '2px solid #ef4444' : 'none',
        outlineOffset: 1,
      }}
    >
      {cell && !exploding && <Shape shape={cell.shape} color={cell.color} size={size} />}
      {orphaned && cell && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: lockSize, lineHeight: 1, pointerEvents: 'none', userSelect: 'none',
        }}>
          🔒
        </div>
      )}
    </div>
  );
}

export default memo(Cell);
