import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color: 'blue' | 'green' | 'purple' | 'orange';
  delay?: number;
}

const colorMap = {
  blue: { bg: 'rgba(14, 165, 233, 0.1)', text: '#0ea5e9', gradient: 'linear-gradient(135deg, #0ea5e9, #2563eb)' },
  green: { bg: 'rgba(16, 185, 129, 0.1)', text: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #059669)' },
  purple: { bg: 'rgba(139, 92, 246, 0.1)', text: '#8b5cf6', gradient: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' },
  orange: { bg: 'rgba(245, 158, 11, 0.1)', text: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
};

export const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon: Icon, trend, color, delay = 0 }) => {
  const theme = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      style={{
        background: 'var(--bg-card)',
        backdropFilter: 'blur(16px)',
        borderRadius: 'var(--border-radius-lg)',
        padding: '24px',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--box-shadow)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: theme.gradient }} />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
          {title}
        </h3>
        <div style={{ 
          width: '40px', height: '40px', borderRadius: '10px', 
          background: theme.bg, color: theme.text, 
          display: 'flex', alignItems: 'center', justifyContent: 'center' 
        }}>
          <Icon size={20} />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
        <span style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>
          {value}
        </span>
      </div>

      {trend && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem' }}>
          <span style={{ 
            display: 'flex', alignItems: 'center', gap: '4px',
            color: trend.isPositive ? '#10b981' : '#ef4444', 
            fontWeight: 600,
            background: trend.isPositive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            padding: '4px 8px', borderRadius: '6px'
          }}>
            {trend.isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {trend.value}%
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>vs mes anterior</span>
        </div>
      )}
    </motion.div>
  );
};
