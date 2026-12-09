import React from 'react';
export function Gema({ size = 64, className = "", titulo = "A JOIA" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`joia-gema ${className}`} role="img" aria-label={titulo}>
      <g stroke="#071321" strokeWidth="3" strokeLinejoin="round">
        <polygon points="30,12 70,12 62,30 38,30" fill="#BCEAFF" />
        <polygon points="30,12 38,30 28,42 8,40" fill="#9BDEFF" />
        <polygon points="70,12 92,40 72,42 62,30" fill="#74C9F5" />
        <polygon points="8,40 28,42 50,70 50,92" fill="#4597D5" />
        <polygon points="61,56 50,70 50,92 71,66" fill="#9BDEFF" />
        <polygon points="92,40 72,42 61,56 71,66" fill="#2E6FE0" />
        <polygon points="38,30 62,30 72,42 50,70 28,42" fill="#D8F2FF" />
      </g>
      <polygon points="50,30 62,30 72,42 50,70" fill="#8FD5F8" />
      <polygon points="38,30 50,30 50,42 28,42" fill="#F3FCFF" />
      <polygon points="38,30 62,30 72,42 50,70 28,42" fill="none" stroke="#071321" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

