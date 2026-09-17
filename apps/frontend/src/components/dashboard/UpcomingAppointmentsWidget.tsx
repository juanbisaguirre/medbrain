import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../ui/Button';

interface Appointment {
  id: string;
  patientName: string;
  startTime: string;
  endTime: string;
  status: string;
}

interface UpcomingAppointmentsWidgetProps {
  appointments: Appointment[];
  onViewCalendar: () => void;
}

const statusColors: Record<string, { bg: string, text: string }> = {
  SCHEDULED: { bg: 'rgba(59, 130, 246, 0.1)', text: '#3b82f6' },
  CONFIRMED: { bg: 'rgba(16, 185, 129, 0.1)', text: '#10b981' },
  CANCELLED: { bg: 'rgba(239, 68, 68, 0.1)', text: '#ef4444' },
  COMPLETED: { bg: 'rgba(139, 92, 246, 0.1)', text: '#8b5cf6' },
};

export const UpcomingAppointmentsWidget: React.FC<UpcomingAppointmentsWidgetProps> = ({ appointments, onViewCalendar }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      style={{
        background: 'var(--bg-card)',
        backdropFilter: 'blur(16px)',
        borderRadius: 'var(--border-radius-lg)',
        padding: '24px',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--box-shadow)',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        height: '100%'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>
          <Calendar size={20} color="var(--primary-color)" /> Próximos Turnos
        </h2>
        <Button variant="secondary" onClick={onViewCalendar}>Ver Agenda Completa</Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {appointments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary)' }}>
            <Calendar size={48} style={{ opacity: 0.2, margin: '0 auto 16px auto' }} />
            <p>No hay turnos próximos programados.</p>
          </div>
        ) : (
          appointments.map((apt, index) => (
            <motion.div 
              key={apt.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              whileHover={{ scale: 1.02, backgroundColor: 'rgba(0,0,0,0.02)' }}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                borderRadius: '12px',
                border: '1px solid var(--border-color)',
                background: 'rgba(255,255,255,0.4)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ 
                  width: '40px', height: '40px', borderRadius: '50%', 
                  background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center' 
                }}>
                  <User size={18} color="var(--text-secondary)" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    {apt.patientName}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <Clock size={14} />
                    {new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                    {new Date(apt.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {(() => {
                  const s = statusColors[apt.status] || { bg: '#eee', text: '#666' };
                  return (
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700, 
                      background: s.bg, color: s.text 
                    }}>
                      {apt.status}
                    </span>
                  );
                })()}
                
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button title="Confirmar" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#10b981' }}>
                    <CheckCircle size={18} />
                  </button>
                  <button title="Cancelar" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}>
                    <XCircle size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};
