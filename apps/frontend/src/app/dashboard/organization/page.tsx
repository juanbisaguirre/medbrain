'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import styles from './page.module.css';

export default function OrganizationPage() {
  const [activeTab, setActiveTab] = useState<'branches' | 'specialties' | 'insurances'>('branches');
  const [branches, setBranches] = useState<any[]>([]);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [insurances, setInsurances] = useState<any[]>([]);
  
  // Modals
  const [isBranchModalOpen, setBranchModalOpen] = useState(false);
  const [isSpecialtyModalOpen, setSpecialtyModalOpen] = useState(false);
  const [isInsuranceModalOpen, setInsuranceModalOpen] = useState(false);

  // Forms
  const [branchForm, setBranchForm] = useState({ name: '', address: '', phone: '' });
  const [specialtyForm, setSpecialtyForm] = useState({ name: '', description: '' });
  const [insuranceForm, setInsuranceForm] = useState({ name: '', code: '' });

  const fetchData = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;
    try {
      const bRes = await fetch('http://localhost:3001/organization/branches', { headers: { Authorization: `Bearer ${token}` } });
      if (bRes.ok) setBranches(await bRes.json());

      const sRes = await fetch('http://localhost:3001/organization/specialties', { headers: { Authorization: `Bearer ${token}` } });
      if (sRes.ok) setSpecialties(await sRes.json());

      const iRes = await fetch('http://localhost:3001/insurances', { headers: { Authorization: `Bearer ${token}` } });
      if (iRes.ok) setInsurances(await iRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    try {
      const res = await fetch('http://localhost:3001/organization/branches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(branchForm)
      });
      if (res.ok) {
        setBranchModalOpen(false);
        setBranchForm({ name: '', address: '', phone: '' });
        fetchData();
      }
    } catch (error) {}
  };

  const handleCreateSpecialty = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    try {
      const res = await fetch('http://localhost:3001/organization/specialties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(specialtyForm)
      });
      if (res.ok) {
        setSpecialtyModalOpen(false);
        setSpecialtyForm({ name: '', description: '' });
        fetchData();
      }
    } catch (error) {}
  };

  const handleCreateInsurance = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    try {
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
    } catch (error) {}
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Organización</h1>
        <p className={styles.subtitle}>Gestiona las sucursales y especialidades de tu clínica.</p>
      </div>

      <div className={styles.tabs}>
        <button 
          className={`${styles.tab} ${activeTab === 'branches' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('branches')}
        >
          🏢 Sucursales
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'specialties' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('specialties')}
        >
          🩺 Especialidades
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'insurances' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('insurances')}
        >
          🏥 Obras Sociales
        </button>
      </div>

      <div className={styles.tabContent}>
        {activeTab === 'branches' && (
          <div>
            <div className={styles.actionRow}>
              <Button onClick={() => setBranchModalOpen(true)}>+ Nueva Sucursal</Button>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Dirección</th>
                  <th>Teléfono</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {branches.length === 0 ? (
                  <tr><td colSpan={4}>No hay sucursales registradas.</td></tr>
                ) : (
                  branches.map(b => (
                    <tr key={b.id}>
                      <td>{b.name}</td>
                      <td>{b.address || '-'}</td>
                      <td>{b.phone || '-'}</td>
                      <td>{b.isActive ? 'Activa' : 'Inactiva'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'specialties' && (
          <div>
            <div className={styles.actionRow}>
              <Button onClick={() => setSpecialtyModalOpen(true)}>+ Nueva Especialidad</Button>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Descripción</th>
                </tr>
              </thead>
              <tbody>
                {specialties.length === 0 ? (
                  <tr><td colSpan={2}>No hay especialidades registradas.</td></tr>
                ) : (
                  specialties.map(s => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.description || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'insurances' && (
          <div>
            <div className={styles.actionRow}>
              <Button onClick={() => setInsuranceModalOpen(true)}>+ Nueva Obra Social</Button>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Código (RNOS)</th>
                </tr>
              </thead>
              <tbody>
                {insurances.length === 0 ? (
                  <tr><td colSpan={2}>No hay obras sociales registradas.</td></tr>
                ) : (
                  insurances.map(i => (
                    <tr key={i.id}>
                      <td>{i.name}</td>
                      <td>{i.code || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Branch Modal */}
      {isBranchModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Nueva Sucursal</h2>
            <form onSubmit={handleCreateBranch} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Nombre de la Sucursal</label>
                <input required className={styles.input} value={branchForm.name} onChange={e => setBranchForm({...branchForm, name: e.target.value})} placeholder="Ej. Sede Norte" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Dirección</label>
                <input className={styles.input} value={branchForm.address} onChange={e => setBranchForm({...branchForm, address: e.target.value})} placeholder="Av. Siempre Viva 123" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Teléfono</label>
                <input className={styles.input} value={branchForm.phone} onChange={e => setBranchForm({...branchForm, phone: e.target.value})} placeholder="1122334455" />
              </div>
              <div className={styles.modalActions}>
                <Button variant="secondary" onClick={() => setBranchModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Guardar Sucursal</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Specialty Modal */}
      {isSpecialtyModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Nueva Especialidad</h2>
            <form onSubmit={handleCreateSpecialty} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Nombre de la Especialidad</label>
                <input required className={styles.input} value={specialtyForm.name} onChange={e => setSpecialtyForm({...specialtyForm, name: e.target.value})} placeholder="Ej. Cardiología Pediátrica" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Descripción</label>
                <input className={styles.input} value={specialtyForm.description} onChange={e => setSpecialtyForm({...specialtyForm, description: e.target.value})} placeholder="Opcional..." />
              </div>
              <div className={styles.modalActions}>
                <Button variant="secondary" onClick={() => setSpecialtyModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Guardar Especialidad</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Insurance Modal */}
      {isInsuranceModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Nueva Obra Social</h2>
            <form onSubmit={handleCreateInsurance} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Nombre de Prestataria</label>
                <input required className={styles.input} value={insuranceForm.name} onChange={e => setInsuranceForm({...insuranceForm, name: e.target.value})} placeholder="Ej. OSDE" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Código / RNOS</label>
                <input className={styles.input} value={insuranceForm.code} onChange={e => setInsuranceForm({...insuranceForm, code: e.target.value})} placeholder="Opcional..." />
              </div>
              <div className={styles.modalActions}>
                <Button variant="secondary" onClick={() => setInsuranceModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Guardar Obra Social</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
