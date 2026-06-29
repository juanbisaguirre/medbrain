'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../components/ui/Button';
import styles from './page.module.css';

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

  if (isLoading) return <div>Cargando panel principal...</div>;
  if (!metrics) return <div>Error cargando métricas.</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Panel de Control Central</h1>
        <p className={styles.subtitle}>Resumen operativo de tu clínica al instante.</p>
      </div>

      <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <span className={styles.metricTitle}>Pacientes Registrados</span>
          <span className={`${styles.metricValue} ${styles.blue}`}>{metrics.totalPatients}</span>
        </div>
        
        <div className={styles.metricCard}>
          <span className={styles.metricTitle}>Citas para Hoy</span>
          <span className={`${styles.metricValue} ${styles.purple}`}>{metrics.appointmentsTodayCount}</span>
        </div>

        {metrics.monthlyRevenue !== null && (
          <div className={styles.metricCard}>
            <span className={styles.metricTitle}>Ingresos este Mes</span>
            <span className={`${styles.metricValue} ${styles.green}`}>${metrics.monthlyRevenue.toFixed(2)}</span>
          </div>
        )}
      </div>

      <div>
        <h2 className={styles.sectionTitle}>Próximos Turnos (Agenda Rápida)</h2>
        <div className={styles.agendaList}>
          {metrics.upcomingAppointments.length === 0 ? (
            <div style={{ padding: '20px', background: 'var(--bg-card)', borderRadius: 'var(--border-radius)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              No hay turnos programados próximos.
            </div>
          ) : (
            metrics.upcomingAppointments.map((apt: any) => (
              <div key={apt.id} className={styles.agendaItem}>
                <div className={styles.agendaItemInfo}>
                  <span className={styles.patientName}>{apt.patientName}</span>
                  <span className={styles.appointmentTime}>
                    {new Date(apt.startTime).toLocaleString()} - {new Date(apt.endTime).toLocaleTimeString()}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <span className={styles.statusBadge}>{apt.status}</span>
                  <Button variant="secondary" onClick={() => router.push('/dashboard/calendar')}>Ver Agenda</Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
