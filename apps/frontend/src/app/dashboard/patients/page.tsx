'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '../../../components/ui/Button';
import styles from './page.module.css';

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  documentId: string;
  email: string;
  phone: string;
}

export default function PatientsListPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const res = await fetch('http://localhost:3001/patients', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error('Error al cargar pacientes');
        
        const data = await res.json();
        setPatients(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatients();
  }, []);

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.title}>Pacientes</h1>
        <Link href="/dashboard/patients/new" style={{ textDecoration: 'none' }}>
          <Button style={{ width: 'auto' }}>+ Nuevo Paciente</Button>
        </Link>
      </div>

      <div className={`glass-panel ${styles.tableContainer}`}>
        {isLoading ? (
          <div className={styles.emptyState}>Cargando pacientes...</div>
        ) : error ? (
          <div className={styles.emptyState} style={{ color: 'var(--error)' }}>{error}</div>
        ) : patients.length === 0 ? (
          <div className={styles.emptyState}>No hay pacientes registrados en la clínica.</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Documento</th>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id}>
                  <td>{p.documentId}</td>
                  <td>{p.firstName}</td>
                  <td>{p.lastName}</td>
                  <td>{p.email || '-'}</td>
                  <td>{p.phone || '-'}</td>
                  <td>
                    <Link href={`/dashboard/patients/${p.id}`} style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 500 }}>
                      Ver EHR
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
