import React from 'react';

export const CardSkeleton: React.FC = () => (
  <div
    style={{
      backgroundColor: 'var(--bg-card)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      padding: '1.25rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
    }}
  >
    <div style={{ width: '40%', height: '16px', backgroundColor: 'var(--border-color)', borderRadius: '4px' }} className="animate-pulse" />
    <div style={{ width: '70%', height: '28px', backgroundColor: 'var(--border-color)', borderRadius: '4px' }} className="animate-pulse" />
    <div style={{ width: '30%', height: '14px', backgroundColor: 'var(--border-color)', borderRadius: '4px' }} className="animate-pulse" />
  </div>
);

export const ListSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
    {Array.from({ length: rows }).map((_, idx) => (
      <div
        key={idx}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.85rem 1rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{ width: '36px', height: '36px', backgroundColor: 'var(--border-color)', borderRadius: 'var(--radius-md)' }} className="animate-pulse" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <div style={{ width: '140px', height: '14px', backgroundColor: 'var(--border-color)', borderRadius: '4px' }} className="animate-pulse" />
            <div style={{ width: '90px', height: '10px', backgroundColor: 'var(--border-color)', borderRadius: '4px' }} className="animate-pulse" />
          </div>
        </div>
        <div style={{ width: '70px', height: '18px', backgroundColor: 'var(--border-color)', borderRadius: '4px' }} className="animate-pulse" />
      </div>
    ))}
  </div>
);
