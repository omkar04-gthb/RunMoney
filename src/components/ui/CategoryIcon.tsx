import React from 'react';
import {
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Tv,
  HeartPulse,
  TrendingUp,
  Wallet,
  MoreHorizontal,
} from 'lucide-react';

export interface CategoryIconProps {
  category: string;
  size?: number;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ category, size = 18 }) => {
  const getCategoryDetails = (): { icon: React.ReactNode; bg: string; color: string } => {
    switch (category) {
      case 'Food & Dining':
        return {
          icon: <Utensils size={size} />,
          bg: 'rgba(245, 158, 11, 0.15)',
          color: '#F59E0B',
        };
      case 'Transport':
        return {
          icon: <Car size={size} />,
          bg: 'rgba(59, 130, 246, 0.15)',
          color: '#3B82F6',
        };
      case 'Shopping':
        return {
          icon: <ShoppingBag size={size} />,
          bg: 'rgba(236, 72, 153, 0.15)',
          color: '#EC4899',
        };
      case 'Bills & Utilities':
        return {
          icon: <Receipt size={size} />,
          bg: 'rgba(139, 92, 246, 0.15)',
          color: '#8B5CF6',
        };
      case 'Entertainment':
        return {
          icon: <Tv size={size} />,
          bg: 'rgba(16, 185, 129, 0.15)',
          color: '#10B981',
        };
      case 'Health & Fitness':
        return {
          icon: <HeartPulse size={size} />,
          bg: 'rgba(239, 68, 68, 0.15)',
          color: '#EF4444',
        };
      case 'Salary & Income':
        return {
          icon: <TrendingUp size={size} />,
          bg: 'rgba(22, 163, 74, 0.15)',
          color: '#16A34A',
        };
      case 'Investments':
        return {
          icon: <Wallet size={size} />,
          bg: 'rgba(99, 102, 241, 0.15)',
          color: '#6366F1',
        };
      case 'Miscellaneous':
      default:
        return {
          icon: <MoreHorizontal size={size} />,
          bg: 'rgba(107, 114, 128, 0.15)',
          color: '#6B7280',
        };
    }
  };

  const { icon, bg, color } = getCategoryDetails();

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${size * 2}px`,
        height: `${size * 2}px`,
        borderRadius: 'var(--radius-md)',
        backgroundColor: bg,
        color: color,
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
  );
};
