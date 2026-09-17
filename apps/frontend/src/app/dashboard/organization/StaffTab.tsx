'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, ShieldAlert } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import styles from './page.module.css';

export const StaffTab = ({ staff, branches, specialties, refresh }: { staff: any[], branches: any[], specialties: any[], refresh: () => void }) => {
  const [selectedPro, setSelectedPro] = useState<any>(null);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ firstName: '', lastName: '', email: '', passwordPlain: '', role: 'RECEPTIONIST' });
  
  // State for assignments
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);

  const handleEdit = (pro: any) => {
    setSelectedPro(pro);
    setSelectedBranches(pro.branches?.map((b: any) => b.id) || []);
    setSelectedSpecialties(pro.specialties?.map((s: any) => s.id) || []);
  };

  const handleSaveAssignments = async () => {
    const token = localStorage.getItem('accessToken');
    
    // Save specialties
    await fetch(`http://localhost:3001/professionals/${selectedPro.id}/specialties`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ specialtyIds: selectedSpecialties })
    });

    // Save branches
    await fetch(`http://localhost:3001/professionals/${selectedPro.id}/branches`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ branchIds: selectedBranches })
    });

    setSelectedPro(null);
    refresh();
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    
    await fetch('http://localhost:3001/professionals/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(createForm)
    });

    setCreateModalOpen(false);
    setCreateForm({ firstName: '', lastName: '', email: '', passwordPlain: '', role: 'RECEPTIONIST' });
    refresh();
  };

  const toggleBranch = (id: string) => {
    setSelectedBranches(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleSpecialty = (id: string) => {
    setSelectedSpecialties(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}><Users /> Staff Médico</h2>
        <Button onClick={() => setCreateModalOpen(true)}>+ Nuevo Miembro</Button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Profesional</th>
              <th>Especialidades</th>
              <th>Sucursales</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {staff.map(pro => (
              <tr key={pro.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{pro.firstName} {pro.lastName}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{pro.email}</div>
                </td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {pro.specialties?.map((s: any) => (
                      <span key={s.id} style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem' }}>
                        {s.name}
                      </span>
                    ))}
                    {(!pro.specialties || pro.specialties.length === 0) && <span style={{ color: '#94a3b8' }}>Ninguna</span>}
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {pro.branches?.map((b: any) => (
                      <span key={b.id} style={{ background: 'rgba(14, 165, 233, 0.1)', color: '#0ea5e9', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem' }}>
                        {b.name}
                      </span>
                    ))}
                    {(!pro.branches || pro.branches.length === 0) && <span style={{ color: '#94a3b8' }}>Ninguna</span>}
                  </div>
                </td>
                <td>
                  <Button variant="secondary" onClick={() => handleEdit(pro)}>Asignar</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedPro && (
        <div className={styles.modalOverlay}>
          <div className="glass-panel" style={{ padding: '24px', width: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3>Asignaciones para Dr/a. {selectedPro.lastName}</h3>
            
            <div style={{ marginTop: '20px' }}>
              <h4 style={{ marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Especialidades</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {specialties.map(s => (
                  <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedSpecialties.includes(s.id)} onChange={() => toggleSpecialty(s.id)} />
                    {s.name}
                  </label>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '24px' }}>
              <h4 style={{ marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Sucursales</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {branches.map(b => (
                  <label key={b.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedBranches.includes(b.id)} onChange={() => toggleBranch(b.id)} />
                    {b.name}
                  </label>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '32px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setSelectedPro(null)}>Cancelar</Button>
              <Button onClick={handleSaveAssignments}>Guardar Cambios</Button>
            </div>
          </div>
        </div>
      )}

      {isCreateModalOpen && (
        <div className={styles.modalOverlay}>
          <div className="glass-panel" style={{ padding: '24px', width: '450px' }}>
            <h3>Agregar Nuevo Miembro del Staff</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
              Se creará un usuario dentro de tu organización. Si el rol es Profesional, se le creará automáticamente un perfil médico.
            </p>
            <form onSubmit={handleCreateStaff} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <input required className={styles.input} style={{ flex: 1 }} placeholder="Nombre" value={createForm.firstName} onChange={e => setCreateForm({...createForm, firstName: e.target.value})} />
                <input required className={styles.input} style={{ flex: 1 }} placeholder="Apellido" value={createForm.lastName} onChange={e => setCreateForm({...createForm, lastName: e.target.value})} />
              </div>
              <input required type="email" className={styles.input} placeholder="Correo Electrónico" value={createForm.email} onChange={e => setCreateForm({...createForm, email: e.target.value})} />
              <input required type="password" className={styles.input} placeholder="Contraseña Temporal" value={createForm.passwordPlain} onChange={e => setCreateForm({...createForm, passwordPlain: e.target.value})} />
              
              <div style={{ marginTop: '8px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Rol en el Sistema</label>
                <select className={styles.input} value={createForm.role} onChange={e => setCreateForm({...createForm, role: e.target.value})}>
                  <option value="RECEPTIONIST">Recepcionista (Solo turnos y caja)</option>
                  <option value="PROFESSIONAL">Médico / Profesional (Solo sus pacientes)</option>
                  <option value="ADMIN">Administrador (Acceso total)</option>
                </select>
              </div>

              <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <Button variant="secondary" type="button" onClick={() => setCreateModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Crear Usuario</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};
