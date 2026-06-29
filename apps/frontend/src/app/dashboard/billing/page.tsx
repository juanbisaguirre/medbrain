'use client';

import React, { useState, useEffect } from 'react';
import styles from './page.module.css';
import { Button } from '../../../components/ui/Button';

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface Invoice {
  id: string;
  patientName: string;
  amount: number;
  totalPaid: number;
  status: 'PENDING' | 'PAID' | 'CANCELED';
  issueDate: string;
  items: InvoiceItem[];
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMethod: 'CASH'
  });

  const fetchInvoices = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('http://localhost:3001/billing/invoices', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setInvoices(await res.json());
      }
    } catch (err) {
      console.error('Failed to fetch invoices', err);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const openPaymentModal = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    const remaining = invoice.amount - invoice.totalPaid;
    setPaymentForm({
      amount: remaining.toString(),
      paymentMethod: 'CASH'
    });
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`http://localhost:3001/billing/invoices/${selectedInvoice.id}/payments`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: parseFloat(paymentForm.amount),
          paymentMethod: paymentForm.paymentMethod
        })
      });

      if (res.ok) {
        setIsPaymentModalOpen(false);
        fetchInvoices();
      } else {
        const err = await res.json();
        alert(err.message || 'Error al procesar pago');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'PENDING': return <span className={`${styles.badge} ${styles.badgePending}`}>Pendiente</span>;
      case 'PAID': return <span className={`${styles.badge} ${styles.badgePaid}`}>Pagado</span>;
      case 'CANCELED': return <span className={`${styles.badge} ${styles.badgeCanceled}`}>Cancelado</span>;
      default: return null;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Caja y Facturación</h1>
        <p className={styles.subtitle}>Gestiona los cobros a pacientes. Las facturas se generan automáticamente al finalizar la consulta médica.</p>
      </div>

      <div className={styles.card}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Paciente</th>
              <th>Total a Cobrar</th>
              <th>Pagado</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>No hay facturas registradas.</td></tr>
            )}
            {invoices.map(inv => (
              <tr key={inv.id}>
                <td>{new Date(inv.issueDate).toLocaleString()}</td>
                <td>{inv.patientName}</td>
                <td>${inv.amount.toFixed(2)}</td>
                <td>${inv.totalPaid.toFixed(2)}</td>
                <td>{getStatusBadge(inv.status)}</td>
                <td>
                  {inv.status === 'PENDING' && (
                    <Button onClick={() => openPaymentModal(inv)}>Cobrar</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isPaymentModalOpen && selectedInvoice && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>Registrar Pago</h2>
            
            <div className={styles.invoiceItems}>
              <h4 style={{ marginBottom: '0.5rem', color: '#0f172a' }}>Detalle de lo facturado:</h4>
              {selectedInvoice.items.map((item, idx) => (
                <div key={idx} className={styles.itemRow}>
                  <span>{item.quantity}x {item.description}</span>
                  <span>${item.totalPrice.toFixed(2)}</span>
                </div>
              ))}
              <div className={styles.itemTotal}>
                Falta cobrar: ${(selectedInvoice.amount - selectedInvoice.totalPaid).toFixed(2)}
              </div>
            </div>

            <form onSubmit={handlePaymentSubmit}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Monto Recibido</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className={styles.input} 
                  required 
                  max={selectedInvoice.amount - selectedInvoice.totalPaid}
                  value={paymentForm.amount} 
                  onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})} 
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Método de Pago</label>
                <select 
                  className={styles.select} 
                  value={paymentForm.paymentMethod}
                  onChange={e => setPaymentForm({...paymentForm, paymentMethod: e.target.value})}
                >
                  <option value="CASH">Efectivo</option>
                  <option value="CREDIT_CARD">Tarjeta de Crédito</option>
                  <option value="DEBIT_CARD">Tarjeta de Débito</option>
                  <option value="TRANSFER">Transferencia / Depósito</option>
                </select>
              </div>

              <div className={styles.modalActions}>
                <Button type="button" variant="secondary" onClick={() => setIsPaymentModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Confirmar Pago</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
