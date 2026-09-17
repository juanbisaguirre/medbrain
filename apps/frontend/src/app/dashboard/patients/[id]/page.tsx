'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Input } from '../../../../components/ui/Input';
import { Button } from '../../../../components/ui/Button';
import styles from './page.module.css';

interface InventoryItem {
  id: string;
  name: string;
  totalStock: number;
}

interface Warehouse {
  id: string;
  name: string;
}

interface ConsumedItem {
  itemId: string;
  warehouseId: string;
  quantity: number;
}

interface PrescriptionItem {
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export default function PatientProfilePage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params.id as string;

  const [activeTab, setActiveTab] = useState<'ehr' | 'consultations' | 'prescriptions' | 'insurances'>('ehr');
  const [data, setData] = useState<any>(null);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [patientInsurances, setPatientInsurances] = useState<any[]>([]);
  const [insurancesList, setInsurancesList] = useState<any[]>([]);
  const [selectedInsuranceId, setSelectedInsuranceId] = useState('');
  const [insurancePlans, setInsurancePlans] = useState<any[]>([]);
  
  // Insurance form state
  const [insuranceForm, setInsuranceForm] = useState({ planId: '', affiliateNumber: '' });
  const [isAssigningInsurance, setIsAssigningInsurance] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Inventory state
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

  // Form State for EHR
  const [ehrForm, setEhrForm] = useState({
    bloodType: '',
    allergies: '',
    chronicConditions: '',
    familyHistory: '',
    surgeries: '',
  });

  // Form State for new Consultation
  const [consultForm, setConsultForm] = useState({
    reason: '',
    symptoms: '',
    diagnosis: '',
    treatment: '',
    notes: '',
  });

  const [consumedItems, setConsumedItems] = useState<ConsumedItem[]>([]);
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([]);

  const fetchInventory = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const [itemsRes, wareRes] = await Promise.all([
        fetch('http://localhost:3001/inventory/items', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:3001/inventory/warehouses', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (itemsRes.ok && wareRes.ok) {
        setItems(await itemsRes.json());
        setWarehouses(await wareRes.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`http://localhost:3001/ehr/patients/${patientId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.medicalRecord) {
          setEhrForm({
            bloodType: json.medicalRecord.bloodType || '',
            allergies: json.medicalRecord.allergies || '',
            chronicConditions: json.medicalRecord.chronicConditions || '',
            familyHistory: json.medicalRecord.familyHistory || '',
            surgeries: json.medicalRecord.surgeries || '',
          });
        }
      }
      
      const presRes = await fetch(`http://localhost:3001/ehr/patients/${patientId}/prescriptions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (presRes.ok) {
        setPrescriptions(await presRes.json());
      }

      // Fetch patient insurances
      const patInsRes = await fetch(`http://localhost:3001/patients/${patientId}/insurances`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (patInsRes.ok) {
        setPatientInsurances(await patInsRes.json());
      }

      // Fetch global insurances list
      const allInsRes = await fetch(`http://localhost:3001/insurances`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (allInsRes.ok) {
        setInsurancesList(await allInsRes.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedInsuranceId) {
      setInsurancePlans([]);
      return;
    }
    const fetchPlans = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const res = await fetch(`http://localhost:3001/insurances/${selectedInsuranceId}/plans`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setInsurancePlans(await res.json());
      } catch (err) { console.error(err); }
    };
    fetchPlans();
  }, [selectedInsuranceId]);

  const handleAssignInsurance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!insuranceForm.planId || !insuranceForm.affiliateNumber) return;
    setIsAssigningInsurance(true);
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`http://localhost:3001/patients/${patientId}/insurances`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          planId: insuranceForm.planId,
          affiliateNumber: insuranceForm.affiliateNumber,
          isPrimary: true
        }),
      });
      if (res.ok) {
        alert('Cobertura asignada con éxito');
        setInsuranceForm({ planId: '', affiliateNumber: '' });
        setSelectedInsuranceId('');
        await fetchData();
      } else {
        alert('Error al asignar cobertura');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAssigningInsurance(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchInventory();
  }, [patientId]);

  const handleUpdateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingRecord(true);
    try {
      const token = localStorage.getItem('accessToken');
      await fetch(`http://localhost:3001/ehr/patients/${patientId}/record`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(ehrForm),
      });
      await fetchData();
      alert('Historia Clínica actualizada con éxito');
    } catch (err) {
      alert('Error al actualizar');
    } finally {
      setIsSavingRecord(false);
    }
  };

  const handleCreateConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('accessToken');
      const payload = {
        ...consultForm,
        consumedItems: consumedItems.length > 0 ? consumedItems : undefined,
      };

      const res = await fetch(`http://localhost:3001/ehr/patients/${patientId}/consultations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
         const errData = await res.json();
         throw new Error(errData.message || 'Error al registrar consulta');
      }

      const resJson = await res.json();
      const consultationId = resJson.id;

      // Create prescription if items exist
      if (prescriptionItems.length > 0) {
        const pRes = await fetch(`http://localhost:3001/ehr/consultations/${consultationId}/prescriptions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            patientId,
            items: prescriptionItems
          }),
        });
        if (!pRes.ok) {
          console.error('Error creando receta', await pRes.text());
        }
      }

      setIsModalOpen(false);
      setConsultForm({ reason: '', symptoms: '', diagnosis: '', treatment: '', notes: '' });
      setConsumedItems([]);
      setPrescriptionItems([]);
      await fetchData();
      await fetchInventory(); // Refresh stock
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddConsumedItem = () => {
    if (items.length > 0 && warehouses.length > 0) {
      setConsumedItems([...consumedItems, { itemId: items[0].id, warehouseId: warehouses[0].id, quantity: 1 }]);
    }
  };

  const handleRemoveConsumedItem = (index: number) => {
    const updated = [...consumedItems];
    updated.splice(index, 1);
    setConsumedItems(updated);
  };

  const updateConsumedItem = (index: number, field: keyof ConsumedItem, value: any) => {
    const updated = [...consumedItems];
    updated[index] = { ...updated[index], [field]: value };
    setConsumedItems(updated);
  };

  const handleAddPrescriptionItem = () => {
    setPrescriptionItems([...prescriptionItems, { medicineName: '', dosage: '', frequency: '', duration: '' }]);
  };

  const handleRemovePrescriptionItem = (index: number) => {
    const updated = [...prescriptionItems];
    updated.splice(index, 1);
    setPrescriptionItems(updated);
  };

  const updatePrescriptionItem = (index: number, field: keyof PrescriptionItem, value: any) => {
    const updated = [...prescriptionItems];
    updated[index] = { ...updated[index], [field]: value };
    setPrescriptionItems(updated);
  };

  if (isLoading) return <div>Cargando perfil del paciente...</div>;
  if (!data || !data.patient) return <div>Paciente no encontrado</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{data.patient.firstName} {data.patient.lastName}</h1>
          <p className={styles.subtitle}>DNI/Pasaporte: {data.patient.documentId} | {data.patient.biologicalSex} | Fecha Nac.: {new Date(data.patient.birthDate).toLocaleDateString()}</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>+ Registrar Evolución</Button>
      </div>

      <div className={styles.tabs}>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'ehr' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('ehr')}
        >
          Historia Clínica Base
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'consultations' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('consultations')}
        >
          Línea de Tiempo (Evoluciones)
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'prescriptions' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('prescriptions')}
        >
          Recetas Médicas
        </button>
        <button 
          className={`${styles.tabBtn} ${activeTab === 'insurances' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('insurances')}
        >
          Cobertura Médica
        </button>
      </div>

      {activeTab === 'ehr' && (
        <form className="glass-panel" style={{ padding: '30px' }} onSubmit={handleUpdateRecord}>
          <div className={styles.formGrid}>
            <Input 
              label="Tipo de Sangre" 
              value={ehrForm.bloodType} 
              onChange={e => setEhrForm({...ehrForm, bloodType: e.target.value})} 
            />
          </div>
          <div className={styles.formGrid}>
            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, marginBottom: '6px', display: 'block' }}>Alergias</label>
              <textarea className={styles.textarea} value={ehrForm.allergies} onChange={e => setEhrForm({...ehrForm, allergies: e.target.value})} />
            </div>
            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, marginBottom: '6px', display: 'block' }}>Enfermedades Crónicas</label>
              <textarea className={styles.textarea} value={ehrForm.chronicConditions} onChange={e => setEhrForm({...ehrForm, chronicConditions: e.target.value})} />
            </div>
          </div>
          <div className={styles.formGrid}>
            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, marginBottom: '6px', display: 'block' }}>Antecedentes Familiares</label>
              <textarea className={styles.textarea} value={ehrForm.familyHistory} onChange={e => setEhrForm({...ehrForm, familyHistory: e.target.value})} />
            </div>
            <div>
              <label style={{ fontSize: '0.9rem', fontWeight: 500, marginBottom: '6px', display: 'block' }}>Cirugías Previas</label>
              <textarea className={styles.textarea} value={ehrForm.surgeries} onChange={e => setEhrForm({...ehrForm, surgeries: e.target.value})} />
            </div>
          </div>
          <Button type="submit" isLoading={isSavingRecord}>Guardar Historia Base</Button>
        </form>
      )}

      {activeTab === 'consultations' && (
        <div className={styles.timeline}>
          {data.consultations.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', padding: '20px' }}>No hay consultas registradas para este paciente.</div>
          ) : (
            data.consultations.map((c: any) => (
              <div key={c.id} className={styles.consultationCard}>
                <div className={styles.consultationHeader}>
                  <strong>Atendido por: Dr/a. {c.professionalName}</strong>
                  <span>{new Date(c.date).toLocaleString()}</span>
                </div>
                
                <div className={styles.consultationSection}>
                  <div className={styles.sectionTitle}>Motivo de Consulta</div>
                  <div>{c.reason}</div>
                </div>
                <div className={styles.consultationSection}>
                  <div className={styles.sectionTitle}>Enfermedad Actual / Síntomas</div>
                  <div>{c.symptoms}</div>
                </div>
                <div className={styles.consultationSection}>
                  <div className={styles.sectionTitle}>Diagnóstico</div>
                  <div>{c.diagnosis}</div>
                </div>
                <div className={styles.consultationSection}>
                  <div className={styles.sectionTitle}>Plan / Tratamiento</div>
                  <div>{c.treatment}</div>
                </div>
                {c.notes && (
                  <div className={styles.consultationSection}>
                    <div className={styles.sectionTitle}>Notas Adicionales</div>
                    <div>{c.notes}</div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'prescriptions' && (
        <div className={styles.timeline}>
          {prescriptions.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', padding: '20px' }}>No hay recetas registradas para este paciente.</div>
          ) : (
            prescriptions.map((p: any) => (
              <div key={p.id} className={styles.consultationCard}>
                <div className={styles.consultationHeader} style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem' }}>Receta Médica</h3>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Emitida: {new Date(p.date || p.createdAt).toLocaleString()} por Dr/a. {p.professional?.firstName || 'Médico'} {p.professional?.lastName || ''}</div>
                  </div>
                  <div>
                    <Button onClick={() => window.open(`/dashboard/prescriptions/${p.id}/print`, '_blank')}>🖨️ Imprimir Receta</Button>
                  </div>
                </div>
                
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.9rem' }}>Medicamento</th>
                      <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.9rem' }}>Dosis</th>
                      <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.9rem' }}>Frecuencia</th>
                      <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.9rem' }}>Duración</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.items?.map((item: any) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '10px', fontSize: '0.95rem' }}><strong>{item.medicineName}</strong></td>
                        <td style={{ padding: '10px', fontSize: '0.95rem' }}>{item.dosage}</td>
                        <td style={{ padding: '10px', fontSize: '0.95rem' }}>{item.frequency}</td>
                        <td style={{ padding: '10px', fontSize: '0.95rem' }}>{item.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'insurances' && (
        <div className={styles.timeline}>
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
            <h3 style={{ marginTop: 0, marginBottom: '16px', fontSize: '1.1rem' }}>Asignar Nueva Cobertura</h3>
            <form onSubmit={handleAssignInsurance} style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Obra Social / Prepagas</label>
                <select 
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  value={selectedInsuranceId}
                  onChange={(e) => setSelectedInsuranceId(e.target.value)}
                  required
                >
                  <option value="">-- Seleccionar --</option>
                  {insurancesList.map(ins => (
                    <option key={ins.id} value={ins.id}>{ins.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ flex: 1, minWidth: '150px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Plan</label>
                <select 
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  value={insuranceForm.planId}
                  onChange={(e) => setInsuranceForm({...insuranceForm, planId: e.target.value})}
                  required
                  disabled={!selectedInsuranceId}
                >
                  <option value="">-- Plan --</option>
                  {insurancePlans.map(plan => (
                    <option key={plan.id} value={plan.id}>{plan.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <Input 
                  label="Número de Afiliado" 
                  value={insuranceForm.affiliateNumber} 
                  onChange={e => setInsuranceForm({...insuranceForm, affiliateNumber: e.target.value})} 
                  required
                />
              </div>
              <div style={{ paddingBottom: '2px' }}>
                <Button type="submit" isLoading={isAssigningInsurance}>Asignar</Button>
              </div>
            </form>
          </div>

          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', color: 'var(--text-primary)' }}>Coberturas Activas</h3>
          {patientInsurances.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', padding: '20px', background: '#f8fafc', borderRadius: '8px' }}>El paciente no tiene obras sociales asignadas.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {patientInsurances.map((pi: any) => (
                <div key={pi.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '1.05rem', color: '#0f172a' }}>
                      {pi.plan?.insurance?.name || 'Obra Social'} - Plan {pi.plan?.name || ''}
                    </h4>
                    <div style={{ color: '#64748b', fontSize: '0.9rem' }}>
                      N° Afiliado: {pi.affiliateNumber} {pi.isPrimary && <span style={{ background: '#dbeafe', color: '#1d4ed8', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', marginLeft: '8px', fontWeight: 600 }}>Principal</span>}
                    </div>
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                    Asignada: {new Date(pi.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--text-primary)' }}>Nueva Evolución (Consulta)</h2>
            <form onSubmit={handleCreateConsultation} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Motivo de Consulta</label>
                <textarea required className={styles.textarea} value={consultForm.reason} onChange={e => setConsultForm({...consultForm, reason: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Síntomas (Enfermedad Actual)</label>
                <textarea required className={styles.textarea} value={consultForm.symptoms} onChange={e => setConsultForm({...consultForm, symptoms: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Diagnóstico (CIE-10 / Textual)</label>
                <textarea required className={styles.textarea} value={consultForm.diagnosis} onChange={e => setConsultForm({...consultForm, diagnosis: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Tratamiento (Recetas / Plan)</label>
                <textarea required className={styles.textarea} value={consultForm.treatment} onChange={e => setConsultForm({...consultForm, treatment: e.target.value})} />
              </div>
              
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px', marginTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <label style={{ fontSize: '0.95rem', fontWeight: 600 }}>Artículos Consumidos (Inventario)</label>
                  <Button type="button" variant="secondary" onClick={handleAddConsumedItem} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>+ Agregar Insumo</Button>
                </div>
                
                {consumedItems.length === 0 && (
                  <p style={{ fontSize: '0.85rem', color: '#64748b' }}>No se han registrado insumos o medicamentos utilizados en esta consulta.</p>
                )}

                {consumedItems.map((item, index) => (
                  <div key={index} style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px', background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ flex: 1 }}>
                      <select 
                        style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        value={item.warehouseId} 
                        onChange={e => updateConsumedItem(index, 'warehouseId', e.target.value)}
                        required
                      >
                        {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                      </select>
                    </div>
                    <div style={{ flex: 2 }}>
                      <select 
                        style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        value={item.itemId} 
                        onChange={e => updateConsumedItem(index, 'itemId', e.target.value)}
                        required
                      >
                        {items.map(i => <option key={i.id} value={i.id}>{i.name} (Disp: {i.totalStock})</option>)}
                      </select>
                    </div>
                    <div style={{ flex: 1 }}>
                      <input 
                        type="number" 
                        min="1" 
                        required 
                        style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        value={item.quantity}
                        onChange={e => updateConsumedItem(index, 'quantity', Number(e.target.value))}
                      />
                    </div>
                    <button type="button" onClick={() => handleRemoveConsumedItem(index)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0 5px' }}>&times;</button>
                  </div>
                ))}
              </div>
              
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px', marginTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <label style={{ fontSize: '0.95rem', fontWeight: 600 }}>Receta Médica</label>
                  <Button type="button" variant="secondary" onClick={handleAddPrescriptionItem} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>+ Agregar Medicamento</Button>
                </div>
                
                {prescriptionItems.map((item, index) => (
                  <div key={index} style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px', background: '#eff6ff', padding: '10px', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                    <input 
                      type="text" 
                      placeholder="Medicamento (Ej: Amoxicilina 500mg)" 
                      style={{ flex: 2, padding: '0.5rem', borderRadius: '6px', border: '1px solid #93c5fd' }}
                      value={item.medicineName}
                      onChange={e => updatePrescriptionItem(index, 'medicineName', e.target.value)}
                      required
                    />
                    <input 
                      type="text" 
                      placeholder="Dosis (Ej: 1 pastilla)" 
                      style={{ flex: 1, padding: '0.5rem', borderRadius: '6px', border: '1px solid #93c5fd' }}
                      value={item.dosage}
                      onChange={e => updatePrescriptionItem(index, 'dosage', e.target.value)}
                      required
                    />
                    <input 
                      type="text" 
                      placeholder="Frecuencia (Ej: Cada 8 hs)" 
                      style={{ flex: 1, padding: '0.5rem', borderRadius: '6px', border: '1px solid #93c5fd' }}
                      value={item.frequency}
                      onChange={e => updatePrescriptionItem(index, 'frequency', e.target.value)}
                      required
                    />
                    <input 
                      type="text" 
                      placeholder="Duración (Ej: 7 días)" 
                      style={{ flex: 1, padding: '0.5rem', borderRadius: '6px', border: '1px solid #93c5fd' }}
                      value={item.duration}
                      onChange={e => updatePrescriptionItem(index, 'duration', e.target.value)}
                      required
                    />
                    <button type="button" onClick={() => handleRemovePrescriptionItem(index)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0 5px' }}>&times;</button>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
                <Button type="button" variant="secondary" onClick={() => { setIsModalOpen(false); setConsumedItems([]); setPrescriptionItems([]); }}>Cancelar</Button>
                <Button type="submit">Registrar Consulta y Descontar Stock</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
