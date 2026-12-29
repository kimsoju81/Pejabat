import React from 'react';
import { LorekToolId } from '../utils/lorekSelection';

export interface LorekToolMeta {
  id: LorekToolId;
  label: string;
  tooltip: string;
}

export const LOREK_TOOLS: LorekToolMeta[] = [
  {
    id: 'lorek-brush',
    label: 'Selection Brush Tool',
    tooltip: 'Selection Brush Tool',
  },
  {
    id: 'lorek-lasso',
    label: 'Lasso Tool',
    tooltip: 'Lasso Tool',
  },
  {
    id: 'lorek-poly',
    label: 'Polygonal Lasso Tool',
    tooltip: 'Polygonal Lasso Tool',
  },
  {
    id: 'lorek-magnetic',
    label: 'Magnetic Lasso Tool',
    tooltip: 'Magnetic Lasso Tool',
  },
  {
    id: 'lorek-smart',
    label: 'Pilih Objek Pintar',
    tooltip: 'Pilih Objek Pintar (Quick Selection)',
  },
];

export const LorekToolIcon: React.FC<{
  toolId: LorekToolId;
  ink?: string;
  isActive?: boolean;
  className?: string;
}> = ({ toolId, ink = '#000000', isActive = false, className = 'w-5 h-5 shrink-0' }) => {
  const accent = isActive ? '#F0ABFC' : '#C026D3';

  if (toolId === 'lorek-brush') {
    // Brush inside a dashed selection outline
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle
          cx="11.5"
          cy="12.5"
          r="8.5"
          fill="none"
          stroke={ink}
          strokeWidth="1.6"
          strokeDasharray="3 2.2"
        />
        <path
          d="M17.2 4.2L19.8 6.8L13.1 13.5L10.5 10.9L17.2 4.2Z"
          fill={accent}
          stroke={ink}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 10.9L13.1 13.5L11.4 15.2C10.1 16.5 8.2 17.2 6.2 17C6.6 15.1 7.6 13.4 9.2 12.2L10.5 10.9Z"
          fill={isActive ? '#FDE047' : '#F59E0B'}
          stroke={ink}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (toolId === 'lorek-lasso') {
    // Freehand lasso loop with dangling knot tail
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M6.5 14.5C3.4 12.6 3 8.2 6.3 5.8C9.8 3.2 16.4 4.1 19.2 7.5C21.6 10.4 19.8 14.8 15.5 15.8C12.2 16.6 8.8 15.9 6.5 14.5Z"
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="7.4" cy="15.2" r="2.1" fill={accent} stroke={ink} strokeWidth="1.3" />
        <path
          d="M7.6 17.2C8.2 19.2 7 20.6 5 21.2"
          fill="none"
          stroke={ink}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (toolId === 'lorek-poly') {
    // Angular polygon lasso with straight edges & corner anchor nodes
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon
          points="5,13 7,5 18,4 20,12 13,16"
          fill="none"
          stroke={ink}
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <circle cx="7" cy="5" r="1.4" fill={ink} />
        <circle cx="18" cy="4" r="1.4" fill={ink} />
        <circle cx="20" cy="12" r="1.4" fill={ink} />
        <circle cx="13" cy="16" r="1.4" fill={ink} />
        <circle cx="5.6" cy="13.8" r="2" fill={accent} stroke={ink} strokeWidth="1.25" />
        <path
          d="M6.2 15.8L8.2 21"
          fill="none"
          stroke={ink}
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (toolId === 'lorek-smart') {
    // Quick Selection / Smart Object Wand with sparkle & dashed marquee
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect
          x="3.5"
          y="4.5"
          width="11"
          height="11"
          rx="2.5"
          fill="none"
          stroke={ink}
          strokeWidth="1.5"
          strokeDasharray="2.5 2"
        />
        <path
          d="M19.8 18.2L11.2 9.6L9.4 11.4L18 20L19.8 18.2Z"
          fill={accent}
          stroke={ink}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M11.2 9.6L13 11.4"
          stroke={ink}
          strokeWidth="1.3"
        />
        <path
          d="M17.5 3.5L18.2 5.4L20.1 6.1L18.2 6.8L17.5 8.7L16.8 6.8L14.9 6.1L16.8 5.4L17.5 3.5Z"
          fill={isActive ? '#FDE047' : '#F59E0B'}
          stroke={ink}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <circle cx="7" cy="18.5" r="1.1" fill={accent} />
      </svg>
    );
  }

  // Magnetic Lasso Tool: polygon lasso with magnet symbol
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <polyline
        points="4.5,14 6.5,5.5 15,4 18.5,8.5"
        fill="none"
        stroke={ink}
        strokeWidth="1.7"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="6.5" cy="5.5" r="1.3" fill={ink} />
      <circle cx="15" cy="4" r="1.3" fill={ink} />
      <circle cx="5" cy="14.5" r="1.9" fill={accent} stroke={ink} strokeWidth="1.2" />
      <path
        d="M5 16.4L5.8 20.5"
        fill="none"
        stroke={ink}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* U-shaped magnet symbol on bottom-right */}
      <path
        d="M12 12.5V16.2C12 18.3 13.7 20 15.8 20C17.9 20 19.6 18.3 19.6 16.2V12.5"
        fill="none"
        stroke={isActive ? '#F87171' : '#DC2626'}
        strokeWidth="2.4"
        strokeLinecap="butt"
      />
      <path
        d="M12 12.5V16.2C12 18.3 13.7 20 15.8 20C17.9 20 19.6 18.3 19.6 16.2V12.5"
        fill="none"
        stroke={ink}
        strokeWidth="0.7"
      />
      <rect x="10.8" y="11" width="2.4" height="2" fill="#E2E8F0" stroke={ink} strokeWidth="0.8" />
      <rect x="18.4" y="11" width="2.4" height="2" fill="#E2E8F0" stroke={ink} strokeWidth="0.8" />
    </svg>
  );
};
