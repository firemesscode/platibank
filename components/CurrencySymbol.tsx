import React from 'react';

export const CurrencySymbol: React.FC<{ className?: string, size?: number, strokeWidth?: number }> = ({ className = "", size = 24, strokeWidth = 2.5 }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth={strokeWidth} 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    {/* Vertical Line */}
    <path d="M7 4v16" />
    {/* K Diagonals */}
    <path d="M7 12l10-8" />
    <path d="M7 12l10 8" />
    {/* Double horizontal lines crossing the vertical stem */}
    <path d="M3 10h8" />
    <path d="M3 14h8" />
  </svg>
);