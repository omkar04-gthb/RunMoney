import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  className = '',
  style,
  id,
  ...props
}) => {
  const inputId = id || 'input-' + Math.random().toString(36).substring(2, 6);

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
    width: '100%',
  };

  const wrapperStyle: React.CSSProperties = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    backgroundColor: 'var(--bg-input)',
    color: 'var(--text-primary)',
    border: error ? '1px solid var(--color-expense)' : '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    padding: leftIcon ? '0.65rem 0.85rem 0.65rem 2.4rem' : rightIcon ? '0.65rem 2.4rem 0.65rem 0.85rem' : '0.65rem 0.85rem',
    fontSize: '0.95rem',
    transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
    ...style,
  };

  const iconLeftStyle: React.CSSProperties = {
    position: 'absolute',
    left: '0.75rem',
    display: 'flex',
    alignItems: 'center',
    color: 'var(--text-secondary)',
    pointerEvents: 'none',
  };

  const iconRightStyle: React.CSSProperties = {
    position: 'absolute',
    right: '0.75rem',
    display: 'flex',
    alignItems: 'center',
    color: 'var(--text-secondary)',
  };

  return (
    <div style={containerStyle}>
      {label && (
        <label htmlFor={inputId} style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
          {label}
        </label>
      )}
      <div style={wrapperStyle}>
        {leftIcon && <div style={iconLeftStyle}>{leftIcon}</div>}
        <input id={inputId} style={inputStyle} className={`run-input ${className}`} {...props} />
        {rightIcon && <div style={iconRightStyle}>{rightIcon}</div>}
      </div>
      {error && <span style={{ fontSize: '0.8rem', color: 'var(--color-expense)' }}>{error}</span>}
      {helperText && !error && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{helperText}</span>}
    </div>
  );
};

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
  className = '',
  style,
  id,
  ...props
}) => {
  const selectId = id || 'select-' + Math.random().toString(36).substring(2, 6);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', width: '100%' }}>
      {label && (
        <label htmlFor={selectId} style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
          {label}
        </label>
      )}
      <select
        id={selectId}
        style={{
          width: '100%',
          backgroundColor: 'var(--bg-input)',
          color: 'var(--text-primary)',
          border: error ? '1px solid var(--color-expense)' : '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '0.65rem 0.85rem',
          fontSize: '0.95rem',
          cursor: 'pointer',
          ...style,
        }}
        className={`run-select ${className}`}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span style={{ fontSize: '0.8rem', color: 'var(--color-expense)' }}>{error}</span>}
    </div>
  );
};
