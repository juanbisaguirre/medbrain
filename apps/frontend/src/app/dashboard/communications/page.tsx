'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import styles from './page.module.css';

interface NotificationLog {
  id: string;
  patient: {
    firstName: string;
    lastName: string;
    phone: string;
  };
  appointment: {
    startTime: string;
    professional: {
      firstName: string;
      lastName: string;
    }
  };
  type: string;
  message: string;
  status: string;
  sentAt: string;
}

export default function CommunicationsPage() {
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTriggering, setIsTriggering] = useState(false);

  const fetchLogs = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('http://localhost:3001/notifications/logs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setLogs(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    
    // Auto refresh every 30 seconds to simulate real-time
    const interval = setInterval(fetchLogs, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleTriggerCron = async () => {
    setIsTriggering(true);
    try {
      const token = localStorage.getItem('accessToken');
      await fetch('http://localhost:3001/notifications/trigger-cron', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Se forzó la revisión de agendas (Cron). Si hay citas en 24hs sin recordar, se enviarán ahora.');
      await fetchLogs();
    } catch (err) {
      alert('Error ejecutando cron manual');
    } finally {
      setIsTriggering(false);
    }
  };

  if (isLoading) return <div style={{ padding: '2rem' }}>Cargando comunicaciones...</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Comunicaciones Enviadas (Logs)</h1>
          <p className={styles.subtitle}>Registro de todos los WhatsApp / Emails enviados a los pacientes</p>
        </div>
        <Button onClick={handleTriggerCron} isLoading={isTriggering}>🔄 Forzar Envío Manual (Cron)</Button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Fecha/Hora Envío</th>
              <th>Paciente</th>
              <th>Tipo</th>
              <th>Mensaje</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '20px' }}>No hay comunicaciones recientes.</td></tr>
            ) : (
              logs.map(log => (
                <tr key={log.id}>
                  <td>{new Date(log.sentAt).toLocaleString()}</td>
                  <td>
                    <strong>{log.patient?.firstName} {log.patient?.lastName}</strong>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Tel: {log.patient?.phone || 'N/A'}</div>
                  </td>
                  <td>
                    <span className={`${styles.badge} ${log.type === 'WHATSAPP' ? styles.badgeWhatsApp : styles.badgeEmail}`}>
                      {log.type}
                    </span>
                  </td>
                  <td style={{ maxWidth: '400px' }}>
                    <div style={{ background: '#f1f5f9', padding: '8px', borderRadius: '6px', fontSize: '0.9rem', fontStyle: 'italic', borderLeft: '3px solid #3b82f6' }}>
                      "{log.message}"
                    </div>
                  </td>
                  <td>
                    <span className={`${styles.badge} ${log.status === 'SENT' ? styles.badgeSuccess : styles.badgeFailed}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
