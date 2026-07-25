import React from 'react';

export interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const RunMoneyLogo: React.FC<LogoProps> = ({ size = 'md' }) => {
  const getDimensions = () => {
    switch (size) {
      case 'sm': return { badgeSize: 26, fontSize: '1rem', iconScale: 14 };
      case 'lg': return { badgeSize: 40, fontSize: '1.6rem', iconScale: 22 };
      case 'md':
      default:
        return { badgeSize: 32, fontSize: '1.25rem', iconScale: 18 };
    }
  };

  const { badgeSize, fontSize, iconScale } = getDimensions();

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', userSelect: 'none' }}>
      {/* Icon Badge */}
      <div
        style={{
          width: `${badgeSize}px`,
          height: `${badgeSize}px`,
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--text-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <svg
          width={iconScale}
          height={iconScale}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Green streak */}
          <path d="M4 18L10 6H14L8 18H4Z" fill="var(--color-income)" />
          {/* Contrast streak */}
          <path d="M10 20L18 8H14L6 20H10Z" fill="var(--bg-primary)" />
        </svg>
      </div>

      {/* Typography */}
      <div style={{ display: 'flex', alignItems: 'baseline', lineHeight: 1 }}>
        <span
          style={{
            fontSize,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          RUN
        </span>
        <span
          style={{
            fontSize,
            fontWeight: 400,
            letterSpacing: '-0.02em',
            color: 'var(--color-income)',
            fontFamily: 'var(--font-sans)',
            marginLeft: '1px',
          }}
        >
          MONEY
        </span>
      </div>
    </div>
  );
};
