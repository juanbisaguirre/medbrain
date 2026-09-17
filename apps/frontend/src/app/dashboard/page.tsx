'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Users, Calendar as CalendarIcon, DollarSign, Activity } from 'lucide-react';
import { MetricCard } from '../../components/dashboard/MetricCard';
import { UpcomingAppointmentsWidget } from '../../components/dashboard/UpcomingAppointmentsWidget';
import styles from './page.module.css';

// Recharts for a quick visual on the dashboard
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

const mockWeeklyData = [
  { name: 'Lun', pacientes: 12 },
  { name: 'Mar', pacientes: 19 },
  { name: 'Mie', pacientes: 15 },
  { name: 'Jue', pacientes: 22 },
  { name: 'Vie', pacientes: 28 },
  { name: 'Sab', pacientes: 10 },
  { name: 'Dom', pacientes: 4 },
];

export default function DashboardOverviewPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const res = await fetch('http://localhost:3001/dashboard/metrics', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          setMetrics(await res.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (isLoading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <motion.div 
        animate={{ rotate: 360 }} 
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
      >
        <Activity size={48} color="var(--primary-color)" />
      </motion.div>
    </div>
  );

  if (!metrics) return <div>Error cargando métricas.</div>;

  return (
    <div className={styles.container}>
      <motion.div 
        className={styles.header}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className={styles.title}>Command Center</h1>
        <p className={styles.subtitle}>Visión general y rendimiento de tu clínica en tiempo real.</p>
      </motion.div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <MetricCard 
          title="Pacientes Registrados" 
          value={metrics.totalPatients} 
          icon={Users} 
          color="blue"
          trend={metrics.trends?.patients}
          delay={0.1}
        />
        <MetricCard 
          title="Citas para Hoy" 
          value={metrics.appointmentsTodayCount} 
          icon={CalendarIcon} 
          color="purple"
          trend={metrics.trends?.appointments}
          delay={0.2}
        />
        {metrics.monthlyRevenue !== null && (
          <MetricCard 
            title="Ingresos este Mes" 
            value={`$${metrics.monthlyRevenue.toFixed(2)}`} 
            icon={DollarSign} 
            color="green"
            trend={metrics.trends?.revenue}
            delay={0.3}
          />
        )}
      </div>

      {/* Main Content Area */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '24px' }}>
        
        {/* Left Column: Charts & Analysis */}
        <motion.div 
          className="glass-panel"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>Flujo de Pacientes (Semana Actual)</h2>
          </div>
          
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockWeeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPacientes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{fontSize: 12}} />
                <YAxis stroke="var(--text-secondary)" tick={{fontSize: 12}} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: 'none', boxShadow: 'var(--box-shadow)' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
                <Area type="monotone" dataKey="pacientes" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorPacientes)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Right Column: Interactive Widget */}
        <div>
          <UpcomingAppointmentsWidget 
            appointments={metrics.upcomingAppointments} 
            onViewCalendar={() => router.push('/dashboard/calendar')}
          />
        </div>
      </div>
    </div>
  );
}
