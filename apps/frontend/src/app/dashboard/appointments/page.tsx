'use client';
import { useState, useEffect } from 'react';
import styles from './page.module.css';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  
  // Filters
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [selectedProfessionalId, setSelectedProfessionalId] = useState<string>('');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState({
    branchId: '', roomId: '', professionalId: '', patientId: '',
    startTime: '', endTime: '', reason: '', patientInsuranceId: ''
  });
  const [patientInsurances, setPatientInsurances] = useState<any[]>([]);

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      let url = `http://localhost:3001/appointments?`;
      if (selectedBranchId) url += `branchId=${selectedBranchId}&`;
      if (selectedProfessionalId) url += `professionalId=${selectedProfessionalId}&`;
      
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setAppointments(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [brRes, profRes, pRes] = await Promise.all([
        fetch('http://localhost:3001/branches', { headers }),
        fetch('http://localhost:3001/users/professionals', { headers }), // We need an endpoint or just all users with role PROFESSIONAL
        fetch('http://localhost:3001/patients', { headers }),
      ]);

      if (brRes.ok) setBranches(await brRes.json());
      if (pRes.ok) setPatients(await pRes.json());
      
      // Temporary hack for professionals since we might not have a dedicated endpoint yet
      const uRes = await fetch('http://localhost:3001/users', { headers });
      if (uRes.ok) {
        const users = await uRes.json();
        setProfessionals(users.filter((u:any) => u.role === 'PROFESSIONAL' || u.role === 'ADMIN')); // Admin included for testing
      }

    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [selectedBranchId, selectedProfessionalId]);

  useEffect(() => {
    if (formState.branchId) {
      const fetchRooms = async () => {
        try {
          const token = localStorage.getItem('accessToken');
          const res = await fetch(`http://localhost:3001/branches/${formState.branchId}/rooms`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) setRooms(await res.json());
        } catch(e) {}
      };
      fetchRooms();
    } else {
      setRooms([]);
    }
  }, [formState.branchId]);

  useEffect(() => {
    if (formState.patientId) {
      const fetchInsurances = async () => {
        try {
          const token = localStorage.getItem('accessToken');
          const res = await fetch(`http://localhost:3001/patients/${formState.patientId}/insurances`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setPatientInsurances(data);
            const primary = data.find((d:any) => d.isPrimary);
            if (primary) {
              setFormState(prev => ({...prev, patientInsuranceId: primary.id}));
            } else if (data.length > 0) {
              setFormState(prev => ({...prev, patientInsuranceId: data[0].id}));
            }
          }
        } catch(e) {}
      };
      fetchInsurances();
    } else {
      setPatientInsurances([]);
    }
  }, [formState.patientId]);

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('http://localhost:3001/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formState),
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchAppointments();
        setFormState({
          branchId: '', roomId: '', professionalId: '', patientId: '',
          startTime: '', endTime: '', reason: '', patientInsuranceId: ''
        });
      } else {
        const err = await res.json();
        alert(`Error: ${err.message}`);
      }
    } catch (err) { console.error(err); }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`http://localhost:3001/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchAppointments();
      }
    } catch(err) { console.error(err); }
  };

  // Calendar render helpers
  const hours = Array.from({ length: 13 }, (_, i) => i + 8); // 8 AM to 8 PM
  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  // Basic calculation for appointment position
  const getAppointmentStyle = (startTime: string, endTime: string) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    
    const startHour = start.getHours() + start.getMinutes() / 60;
    const endHour = end.getHours() + end.getMinutes() / 60;
    
    // Day of week (0 = Sunday, 1 = Monday). We want 1=Monday...7=Sunday for grid
    let dayOfWeek = start.getDay();
    if (dayOfWeek === 0) dayOfWeek = 7;
    
    // Relative to 8 AM
    const top = (startHour - 8) * 60;
    const height = (endHour - startHour) * 60;

    return {
      top: `${top}px`,
      height: `${height}px`,
      gridColumn: dayOfWeek + 1 // +1 because time column is first
    };
  };

  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'SCHEDULED': return 'Programado';
      case 'CONFIRMED': return 'Confirmado';
      case 'WAITING_ROOM': return 'En Espera';
      case 'IN_PROGRESS': return 'En Atención';
      case 'COMPLETED': return 'Completado';
      case 'CANCELED': return 'Cancelado';
      default: return status;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-primary)' }}>Agenda Inteligente</h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>Gestiona los turnos de la clínica</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>+ Nuevo Turno</Button>
      </div>

      <div className={styles.filters}>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Sucursal</label>
          <select value={selectedBranchId} onChange={e => setSelectedBranchId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <option value="">Todas las sucursales</option>
            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Profesional</label>
          <select value={selectedProfessionalId} onChange={e => setSelectedProfessionalId(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <option value="">Todos los profesionales</option>
            {professionals.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
          </select>
        </div>
      </div>

      <div className={styles.mainLayout}>
        <div className={styles.calendarContainer}>
          <div className={styles.calendarHeader}>
            <div className={styles.calendarDayHeader} style={{ justifyContent: 'center', fontSize: '0.9rem' }}>Hora</div>
            {days.map(d => (
              <div key={d} className={styles.calendarDayHeader}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{d}</span>
              </div>
            ))}
          </div>
          <div className={styles.calendarBody}>
            <div className={styles.calendarGrid}>
              <div className={styles.timeColumn} style={{ gridRow: `1 / span ${hours.length}` }}>
                {hours.map(h => (
                  <div key={h} className={styles.timeSlot}>{h}:00</div>
                ))}
              </div>
              
              {days.map((d, i) => (
                <div key={d} className={styles.dayColumn} style={{ gridRow: `1 / span ${hours.length}`, gridColumn: i + 2 }}>
                  {hours.map(h => (
                    <div key={h} className={styles.daySlot} />
                  ))}
                </div>
              ))}

              {appointments.filter(a => a.status !== 'CANCELED').map(app => (
                <div 
                  key={app.id} 
                  className={`${styles.appointmentCard} ${styles[app.status]}`}
                  style={getAppointmentStyle(app.startTime, app.endTime)}
                  onClick={() => alert(`Turno: ${app.patientName} con ${app.professionalName}`)}
                >
                  <div style={{ fontWeight: 600, marginBottom: '2px' }}>{app.patientName}</div>
                  <div>{app.insuranceName || 'Particular'}</div>
                  <div style={{ marginTop: 'auto', fontSize: '0.75rem', fontWeight: 600 }}>{getStatusLabel(app.status)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.sidebarContainer}>
          <div className={styles.flowPanel}>
            <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>Sala de Espera</h3>
            <div className={styles.flowList}>
              {appointments.filter(a => a.status === 'WAITING_ROOM' || a.status === 'CONFIRMED').length === 0 && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No hay pacientes esperando.</p>
              )}
              {appointments.filter(a => a.status === 'WAITING_ROOM' || a.status === 'CONFIRMED').map(app => (
                <div key={app.id} className={styles.flowItem}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{app.patientName}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {new Date(app.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Dr. {app.professionalName}</div>
                  <select 
                    style={{ marginTop: '8px', padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value)}
                  >
                    <option value="CONFIRMED">Confirmado</option>
                    <option value="WAITING_ROOM">En Sala de Espera</option>
                    <option value="IN_PROGRESS">Pasar a Consultorio</option>
                    <option value="CANCELED">Cancelar</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 style={{ margin: '0 0 24px 0', color: 'var(--text-primary)' }}>Agendar Nuevo Turno</h2>
            <form onSubmit={handleCreateAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className={styles.formGrid}>
                <div className={styles.formField}>
                  <label>Sucursal</label>
                  <select required value={formState.branchId} onChange={e => setFormState({...formState, branchId: e.target.value})}>
                    <option value="">Seleccionar Sucursal</option>
                    {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div className={styles.formField}>
                  <label>Consultorio</label>
                  <select required value={formState.roomId} onChange={e => setFormState({...formState, roomId: e.target.value})} disabled={!formState.branchId}>
                    <option value="">Seleccionar Consultorio</option>
                    {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </div>
                <div className={styles.formField}>
                  <label>Profesional</label>
                  <select required value={formState.professionalId} onChange={e => setFormState({...formState, professionalId: e.target.value})}>
                    <option value="">Seleccionar Profesional</option>
                    {professionals.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
                  </select>
                </div>
                <div className={styles.formField}>
                  <label>Paciente</label>
                  <select required value={formState.patientId} onChange={e => setFormState({...formState, patientId: e.target.value})}>
                    <option value="">Seleccionar Paciente</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
                  </select>
                </div>
                {formState.patientId && (
                  <div className={styles.formField} style={{ gridColumn: 'span 2' }}>
                    <label>Cobertura a utilizar</label>
                    <select value={formState.patientInsuranceId} onChange={e => setFormState({...formState, patientInsuranceId: e.target.value})}>
                      <option value="">Particular / Sin Cobertura</option>
                      {patientInsurances.map(pi => (
                        <option key={pi.id} value={pi.id}>{pi.plan?.insurance?.name} - {pi.plan?.name} (N° {pi.affiliateNumber}) {pi.isPrimary ? '⭐' : ''}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className={styles.formField}>
                  <label>Fecha y Hora de Inicio</label>
                  <input type="datetime-local" required value={formState.startTime} onChange={e => setFormState({...formState, startTime: e.target.value})} />
                </div>
                <div className={styles.formField}>
                  <label>Fecha y Hora de Fin</label>
                  <input type="datetime-local" required value={formState.endTime} onChange={e => setFormState({...formState, endTime: e.target.value})} />
                </div>
                <div className={styles.formField} style={{ gridColumn: 'span 2' }}>
                  <label>Motivo</label>
                  <input type="text" required value={formState.reason} onChange={e => setFormState({...formState, reason: e.target.value})} placeholder="Ej. Consulta General, Control..." />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Agendar Turno</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
