'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '../../../../components/ui/Input';
import { Button } from '../../../../components/ui/Button';

export default function NewPatientPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    documentId: '',
    birthDate: '',
    biologicalSex: 'OTHER',
    email: '',
    phone: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('http://localhost:3001/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Error al crear el paciente');
      }

      router.push('/dashboard/patients');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '30px', color: 'var(--text-primary)' }}>Registrar Paciente</h1>
      
      <div className="glass-panel" style={{ padding: '30px', maxWidth: '600px' }}>
        {error && <div style={{ color: 'var(--error)', marginBottom: '20px', padding: '10px', background: 'rgba(230, 57, 70, 0.1)', borderRadius: '8px' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input label="Nombres" name="firstName" required value={formData.firstName} onChange={handleChange} disabled={isLoading} />
            <Input label="Apellidos" name="lastName" required value={formData.lastName} onChange={handleChange} disabled={isLoading} />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input label="Documento (DNI/Pasaporte)" name="documentId" required value={formData.documentId} onChange={handleChange} disabled={isLoading} />
            <Input label="Fecha de Nacimiento" type="date" name="birthDate" required value={formData.birthDate} onChange={handleChange} disabled={isLoading} />
          </div>

          <div style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.9rem', fontWeight: 500 }}>Sexo Biológico</label>
            <select 
              name="biologicalSex" 
              value={formData.biologicalSex} 
              onChange={handleChange}
              disabled={isLoading}
              style={{ padding: '12px 16px', borderRadius: 'var(--border-radius)', border: '1px solid var(--border-color)', background: 'var(--bg-main)', color: 'var(--text-primary)' }}
            >
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
              <option value="OTHER">Otro</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input label="Correo Electrónico" type="email" name="email" value={formData.email} onChange={handleChange} disabled={isLoading} />
            <Input label="Teléfono" name="phone" value={formData.phone} onChange={handleChange} disabled={isLoading} />
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '20px' }}>
            <Button type="button" variant="secondary" onClick={() => router.push('/dashboard/patients')} disabled={isLoading}>Cancelar</Button>
            <Button type="submit" isLoading={isLoading}>Guardar Paciente</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
