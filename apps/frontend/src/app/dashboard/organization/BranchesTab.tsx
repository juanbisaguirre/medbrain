'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Plus, Users } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import styles from './page.module.css';

export const BranchesTab = ({ branches, refresh }: { branches: any[], refresh: () => void }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', phone: '' });

  const [selectedBranch, setSelectedBranch] = useState<any>(null);
  const [rooms, setRooms] = useState<any[]>([]);
  const [roomForm, setRoomForm] = useState({ name: '', floor: '' });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    await fetch('http://localhost:3001/organization/branches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    });
    setModalOpen(false);
    setForm({ name: '', address: '', phone: '' });
    refresh();
  };

  const loadRooms = async (branch: any) => {
    setSelectedBranch(branch);
    const token = localStorage.getItem('accessToken');
    const res = await fetch(`http://localhost:3001/organization/branches/${branch.id}/rooms`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setRooms(await res.json());
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    await fetch(`http://localhost:3001/organization/branches/${selectedBranch.id}/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(roomForm)
    });
    setRoomForm({ name: '', floor: '' });
    loadRooms(selectedBranch);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}><Building2 /> Sucursales</h2>
        <Button onClick={() => setModalOpen(true)}><Plus size={16} /> Nueva Sucursal</Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {branches.map((b) => (
          <div key={b.id} style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', background: 'rgba(255,255,255,0.02)' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>{b.name}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0 0 16px 0' }}>{b.address || 'Sin dirección'}</p>
            <Button variant="secondary" onClick={() => loadRooms(b)}>Ver Consultorios</Button>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className="glass-panel" style={{ padding: '24px', width: '400px' }}>
            <h3>Nueva Sucursal</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <input className={styles.input} required placeholder="Nombre" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              <input className={styles.input} placeholder="Dirección" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
              <input className={styles.input} placeholder="Teléfono" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Guardar</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedBranch && (
        <div className={styles.modalOverlay}>
          <div className="glass-panel" style={{ padding: '24px', width: '500px', maxHeight: '80vh', overflowY: 'auto' }}>
            <h3>Consultorios en {selectedBranch.name}</h3>
            
            <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {rooms.map(r => (
                <div key={r.id} style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: '8px' }}>
                  <strong>{r.name}</strong> {r.floor && <span style={{ color: 'var(--text-secondary)' }}>- Piso {r.floor}</span>}
                </div>
              ))}
              {rooms.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No hay consultorios.</p>}
            </div>

            <form onSubmit={handleCreateRoom} style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
              <input className={styles.input} required placeholder="Nombre (Ej. Consultorio 1)" value={roomForm.name} onChange={e => setRoomForm({...roomForm, name: e.target.value})} />
              <input className={styles.input} placeholder="Piso" value={roomForm.floor} onChange={e => setRoomForm({...roomForm, floor: e.target.value})} style={{ width: '80px' }} />
              <Button type="submit">Agregar</Button>
            </form>

            <div style={{ marginTop: '24px', textAlign: 'right' }}>
              <Button variant="secondary" onClick={() => setSelectedBranch(null)}>Cerrar</Button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
