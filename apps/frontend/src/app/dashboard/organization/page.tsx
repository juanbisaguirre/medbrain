'use client';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Plus, Stethoscope, ShieldAlert, Users } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import styles from './page.module.css';

import { BranchesTab } from './BranchesTab';
import { StaffTab } from './StaffTab';

export default function OrganizationPage() {
  const [activeTab, setActiveTab] = useState<'branches' | 'staff' | 'specialties' | 'insurances'>('branches');
  const [branches, setBranches] = useState<any[]>([]);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [insurances, setInsurances] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  
  const [isSpecialtyModalOpen, setSpecialtyModalOpen] = useState(false);
  const [isInsuranceModalOpen, setInsuranceModalOpen] = useState(false);

  const [specialtyForm, setSpecialtyForm] = useState({ name: '', description: '' });
  const [insuranceForm, setInsuranceForm] = useState({ name: '', code: '' });

  const fetchData = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [bRes, sRes, iRes, pRes] = await Promise.all([
        fetch('http://localhost:3001/organization/branches', { headers }),
        fetch('http://localhost:3001/organization/specialties', { headers }),
        fetch('http://localhost:3001/insurances', { headers }),
        fetch('http://localhost:3001/professionals', { headers })
      ]);
      
      if (bRes.ok) setBranches(await bRes.json());
      if (sRes.ok) setSpecialties(await sRes.json());
      if (iRes.ok) setInsurances(await iRes.json());
      if (pRes.ok) setStaff(await pRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSpecialty = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    const res = await fetch('http://localhost:3001/organization/specialties', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(specialtyForm)
    });
    if (res.ok) {
      setSpecialtyModalOpen(false);
      setSpecialtyForm({ name: '', description: '' });
      fetchData();
    }
  };

  const handleCreateInsurance = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    const res = await fetch('http://localhost:3001/insurances', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(insuranceForm)
    });
    if (res.ok) {
      setInsuranceModalOpen(false);
      setInsuranceForm({ name: '', code: '' });
      fetchData();
    }
  };

  return (
    <div className={styles.container}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className={styles.header}>
        <h1 className={styles.title}>Gestión Hospitalaria</h1>
        <p className={styles.subtitle}>Administra sedes, equipo médico y coberturas.</p>
      </motion.div>

      <div className={styles.tabs} style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {[
          { id: 'branches', label: 'Sucursales', icon: Building2 },
          { id: 'staff', label: 'Staff Médico', icon: Users },
          { id: 'specialties', label: 'Especialidades', icon: Stethoscope },
          { id: 'insurances', label: 'Obras Sociales', icon: ShieldAlert },
        ].map(t => (
          <button 
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '12px 24px', borderRadius: '12px', border: 'none', cursor: 'pointer',
              fontWeight: 600, transition: 'all 0.2s',
              background: activeTab === t.id ? 'var(--primary-color)' : 'var(--bg-card)',
              color: activeTab === t.id ? 'white' : 'var(--text-secondary)',
              boxShadow: activeTab === t.id ? '0 4px 12px rgba(15, 82, 186, 0.3)' : 'none',
              border: activeTab === t.id ? 'none' : '1px solid var(--border-color)',
            }}
          >
            <t.icon size={18} /> {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'branches' && <BranchesTab branches={branches} refresh={fetchData} />}
          {activeTab === 'staff' && <StaffTab staff={staff} branches={branches} specialties={specialties} refresh={fetchData} />}
          
          {activeTab === 'specialties' && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}><Stethoscope /> Especialidades</h2>
                <Button onClick={() => setSpecialtyModalOpen(true)}><Plus size={16} /> Nueva Especialidad</Button>
              </div>
              <table className={styles.table}>
                <thead><tr><th>Nombre</th><th>Descripción</th></tr></thead>
                <tbody>
                  {specialties.length === 0 ? <tr><td colSpan={2}>No hay especialidades</td></tr> : specialties.map(s => (
                    <tr key={s.id}><td>{s.name}</td><td>{s.description || '-'}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'insurances' && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}><ShieldAlert /> Obras Sociales</h2>
                <Button onClick={() => setInsuranceModalOpen(true)}><Plus size={16} /> Nueva Obra Social</Button>
              </div>
              <table className={styles.table}>
                <thead><tr><th>Nombre</th><th>Código (RNOS)</th></tr></thead>
                <tbody>
                  {insurances.length === 0 ? <tr><td colSpan={2}>No hay obras sociales</td></tr> : insurances.map(i => (
                    <tr key={i.id}><td>{i.name}</td><td>{i.code || '-'}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {isSpecialtyModalOpen && (
        <div className={styles.modalOverlay}>
          <div className="glass-panel" style={{ padding: '24px', width: '400px' }}>
            <h3>Nueva Especialidad</h3>
            <form onSubmit={handleCreateSpecialty} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <input required className={styles.input} value={specialtyForm.name} onChange={e => setSpecialtyForm({...specialtyForm, name: e.target.value})} placeholder="Ej. Cardiología" />
              <input className={styles.input} value={specialtyForm.description} onChange={e => setSpecialtyForm({...specialtyForm, description: e.target.value})} placeholder="Descripción..." />
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <Button variant="secondary" type="button" onClick={() => setSpecialtyModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Guardar</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isInsuranceModalOpen && (
        <div className={styles.modalOverlay}>
          <div className="glass-panel" style={{ padding: '24px', width: '400px' }}>
            <h3>Nueva Obra Social</h3>
            <form onSubmit={handleCreateInsurance} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <input required className={styles.input} value={insuranceForm.name} onChange={e => setInsuranceForm({...insuranceForm, name: e.target.value})} placeholder="Ej. OSDE" />
              <input className={styles.input} value={insuranceForm.code} onChange={e => setInsuranceForm({...insuranceForm, code: e.target.value})} placeholder="RNOS (opcional)" />
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <Button variant="secondary" type="button" onClick={() => setInsuranceModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Guardar</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
