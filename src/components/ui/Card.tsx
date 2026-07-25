import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  bordered?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  interactive = false,
  bordered = true,
  className = '',
  style,
  ...props
}) => {
  const cardStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-card)',
    borderRadius: 'var(--radius-md)',
    border: bordered ? '1px solid var(--border-color)' : 'none',
    padding: '1.25rem',
    transition: 'transform var(--transition-fast), border-color var(--transition-fast), box-shadow var(--transition-fast)',
    cursor: interactive ? 'pointer' : 'default',
    ...style
  };

  return (
    <div style={cardStyle} className={`run-card ${interactive ? 'run-card-interactive' : ''} ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', style, ...props }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', ...style }} className={className} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ children, className = '', style, ...props }) => (
  <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0, ...style }} className={className} {...props}>
    {children}
  </h3>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', style, ...props }) => (
  <div style={{ ...style }} className={className} {...props}>
    {children}
  </div>
);
