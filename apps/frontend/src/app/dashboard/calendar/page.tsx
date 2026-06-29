'use client';

import React, { useState, useEffect, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import styles from './page.module.css';
import { Button } from '../../../components/ui/Button';

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
}

interface Professional {
  id: string;
  email: string;
  role: string;
}

interface Appointment {
  id: string;
  title: string;
  start: Date;
  end: Date;
  extendedProps: {
    patientId: string;
    professionalId: string;
    reason: string;
    status: string;
  }
}

export default function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  
  // Modal states
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  // Form State
  const [form, setForm] = useState({
    patientId: '',
    professionalId: '',
    reason: '',
    start: '',
    end: '',
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      
      const [apptsRes, patientsRes, usersRes] = await Promise.all([
        fetch('http://localhost:3001/appointments', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:3001/patients', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:3001/auth/users', { headers: { Authorization: `Bearer ${token}` } }) // Assuming an endpoint exists or we use a workaround
      ]);
      
      if (apptsRes.ok) {
        const data = await apptsRes.json();
        const formatted = data.map((app: any) => {
          let color = '#0ea5e9'; // SCHEDULED
          if (app.status === 'COMPLETED') color = '#22c55e';
          if (app.status === 'CANCELED') color = '#ef4444';
          if (app.status === 'NO_SHOW') color = '#f59e0b';
          
          return {
            id: app.id,
            title: `${app.patientName} (${app.reason})`,
            start: new Date(app.startTime),
            end: new Date(app.endTime),
            backgroundColor: color,
            borderColor: color,
            extendedProps: {
              patientId: app.patientId,
              professionalId: app.professionalId,
              patientName: app.patientName,
              professionalName: app.professionalName,
              reason: app.reason,
              status: app.status
            }
          };
        });
        setAppointments(formatted);
      }

      if (patientsRes.ok) {
        setPatients((await patientsRes.json()).data || []);
      }
      
      // Note: If /auth/users doesn't exist, this will just be empty.
      if (usersRes.ok) {
        const users = await usersRes.json();
        setProfessionals(users.filter((u: any) => u.role === 'PROFESSIONAL' || u.role === 'ADMIN'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDateSelect = (selectInfo: any) => {
    setForm({
      ...form,
      start: selectInfo.startStr.substring(0, 16), // YYYY-MM-DDTHH:mm
      end: selectInfo.endStr.substring(0, 16),
    });
    setIsNewModalOpen(true);
    selectInfo.view.calendar.unselect();
  };

  const handleEventClick = (clickInfo: any) => {
    setSelectedEvent(clickInfo.event);
    setIsEditModalOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('http://localhost:3001/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          patientId: form.patientId,
          professionalId: form.professionalId,
          startTime: new Date(form.start).toISOString(),
          endTime: new Date(form.end).toISOString(),
          reason: form.reason
        })
      });
      if (res.ok) {
        setIsNewModalOpen(false);
        setForm({ patientId: '', professionalId: '', reason: '', start: '', end: '' });
        fetchData();
      } else {
        const err = await res.json();
        alert(err.message || 'Error al agendar');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!selectedEvent) return;
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`http://localhost:3001/appointments/${selectedEvent.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setIsEditModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Agenda / Citas</h1>
        <Button onClick={() => {
          const now = new Date();
          const end = new Date(now.getTime() + 30 * 60000); // +30 mins
          setForm({
            ...form,
            start: now.toISOString().substring(0, 16),
            end: end.toISOString().substring(0, 16)
          });
          setIsNewModalOpen(true);
        }}>Nueva Cita</Button>
      </div>

      <div className={styles.calendarWrapper}>
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
          }}
          initialView="timeGridWeek"
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          weekends={true}
          events={appointments}
          select={handleDateSelect}
          eventClick={handleEventClick}
          height="100%"
          slotMinTime="07:00:00"
          slotMaxTime="21:00:00"
          allDaySlot={false}
          locale="es"
        />
      </div>

      {/* NEW APPOINTMENT MODAL */}
      {isNewModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>Agendar Cita</h2>
            <form onSubmit={handleCreateSubmit}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Paciente</label>
                <select className={styles.select} required value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})}>
                  <option value="">Seleccionar Paciente...</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.label}>Profesional</label>
                <select className={styles.select} required value={form.professionalId} onChange={e => setForm({...form, professionalId: e.target.value})}>
                  <option value="">Seleccionar Profesional...</option>
                  {professionals.map(p => <option key={p.id} value={p.id}>{p.email} ({p.role})</option>)}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className={styles.formGroup} style={{ flex: 1 }}>
                  <label className={styles.label}>Inicio</label>
                  <input type="datetime-local" className={styles.input} required value={form.start} onChange={e => setForm({...form, start: e.target.value})} />
                </div>
                <div className={styles.formGroup} style={{ flex: 1 }}>
                  <label className={styles.label}>Fin</label>
                  <input type="datetime-local" className={styles.input} required value={form.end} onChange={e => setForm({...form, end: e.target.value})} />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Motivo de la Cita</label>
                <textarea className={styles.textarea} required value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} />
              </div>

              <div className={styles.modalActions}>
                <Button type="button" variant="secondary" onClick={() => setIsNewModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Guardar Cita</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT/VIEW MODAL */}
      {isEditModalOpen && selectedEvent && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>Detalles de Cita</h2>
            <div style={{ marginBottom: '1.5rem', lineHeight: '1.6', color: '#334155' }}>
              <p><strong>Paciente:</strong> {selectedEvent.extendedProps.patientName}</p>
              <p><strong>Profesional:</strong> {selectedEvent.extendedProps.professionalName}</p>
              <p><strong>Motivo:</strong> {selectedEvent.extendedProps.reason}</p>
              <p><strong>Horario:</strong> {selectedEvent.start?.toLocaleString()} - {selectedEvent.end?.toLocaleString()}</p>
              <p><strong>Estado Actual:</strong> {selectedEvent.extendedProps.status}</p>
            </div>

            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#0f172a' }}>Cambiar Estado:</h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
              <Button type="button" variant="secondary" onClick={() => handleUpdateStatus('SCHEDULED')}>Agendada</Button>
              <Button type="button" style={{ background: '#22c55e' }} onClick={() => handleUpdateStatus('COMPLETED')}>Completada</Button>
              <Button type="button" style={{ background: '#f59e0b' }} onClick={() => handleUpdateStatus('NO_SHOW')}>No Asistió</Button>
              <Button type="button" style={{ background: '#ef4444' }} onClick={() => handleUpdateStatus('CANCELED')}>Cancelar Cita</Button>
            </div>

            <div className={styles.modalActions}>
              <Button type="button" variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cerrar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
