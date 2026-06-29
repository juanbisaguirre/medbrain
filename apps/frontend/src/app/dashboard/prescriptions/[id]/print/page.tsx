'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import styles from './print.module.css';

export default function PrintPrescriptionPage() {
  const params = useParams();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        // Actually, we need an endpoint to fetch a single prescription by ID, or we fetch all for patient and filter.
        // Wait, the API doesn't have a GET /ehr/prescriptions/:id endpoint.
        // I will just fetch all patients prescriptions if I don't know the patientId?
        // Ah, I missed adding a specific endpoint for a single prescription.
        // I'll fetch it by calling a new endpoint GET /ehr/prescriptions/:id
        const res = await fetch(`http://localhost:3001/ehr/prescriptions/${params.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          setData(await res.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrescription();
  }, [params.id]);

  useEffect(() => {
    if (data) {
      // Trigger print after rendering
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [data]);

  if (isLoading) return <div style={{ padding: '2rem' }}>Generando receta...</div>;
  if (!data) return <div style={{ padding: '2rem' }}>Error: Receta no encontrada</div>;

  return (
    <div className={styles.printContainer}>
      <div className={styles.header}>
        <div className={styles.clinicInfo}>
          <h1>Centro Médico GesMedico</h1>
          <p>Av. Siempre Viva 123, Ciudad</p>
          <p>Tel: (123) 456-7890</p>
        </div>
        <div className={styles.doctorInfo}>
          <h2>Dr/a. {data.professional?.firstName} {data.professional?.lastName}</h2>
          <p>Matrícula Nacional: {data.professional?.documentId || 'M.N. 12345'}</p>
        </div>
      </div>

      <div className={styles.patientInfo}>
        <div className={styles.row}>
          <strong>Paciente:</strong> {data.patient?.firstName} {data.patient?.lastName}
        </div>
        <div className={styles.row}>
          <strong>DNI/Pasaporte:</strong> {data.patient?.documentId}
        </div>
        <div className={styles.row}>
          <strong>Fecha de Emisión:</strong> {new Date(data.date || data.createdAt).toLocaleDateString()}
        </div>
      </div>

      <div className={styles.prescriptionBody}>
        <h3 className={styles.rpTitle}>Rp/</h3>
        
        <table className={styles.itemsTable}>
          <thead>
            <tr>
              <th>Medicamento</th>
              <th>Dosis</th>
              <th>Frecuencia</th>
              <th>Duración</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((item: any, i: number) => (
              <tr key={i}>
                <td><strong>{item.medicineName}</strong></td>
                <td>{item.dosage}</td>
                <td>{item.frequency}</td>
                <td>{item.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <div className={styles.signatureBox}>
          {/* Espacio para la firma. En el futuro aquí iría la imagen <img src={data.professional.signatureUrl} /> */}
          <div className={styles.signatureLine}></div>
          <p>Firma y Sello del Profesional</p>
        </div>
      </div>
      
      <div className={styles.noPrint} style={{ textAlign: 'center', marginTop: '20px' }}>
        <button onClick={() => window.print()} style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Imprimir Nuevamente
        </button>
      </div>
    </div>
  );
}
