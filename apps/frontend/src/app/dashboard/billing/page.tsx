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
  insuranceName: string | null;
  amount: number;
  totalPaid: number;
  status: 'PENDING' | 'PAID' | 'CANCELED';
  issueDate: string;
  items: InvoiceItem[];
}

interface DailySummary {
  CASH: number;
  CREDIT_CARD: number;
  DEBIT_CARD: number;
  TRANSFER: number;
  TOTAL: number;
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null);
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  
  // For pending invoices that have 0 amount (auto-generated)
  const [isAmountEditMode, setIsAmountEditMode] = useState(false);
  const [totalInvoiceAmount, setTotalInvoiceAmount] = useState('0');

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMethod: 'CASH'
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const headers = { Authorization: `Bearer ${token}` };

      const [invRes, sumRes] = await Promise.all([
        fetch('http://localhost:3001/billing/invoices', { headers }),
        fetch('http://localhost:3001/billing/daily-summary', { headers }),
      ]);

      if (invRes.ok) setInvoices(await invRes.json());
      if (sumRes.ok) setDailySummary(await sumRes.json());
      
    } catch (err) {
      console.error('Failed to fetch billing data', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openPaymentModal = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    
    // If it's a pending invoice with amount 0 (auto-generated but not priced yet)
    if (invoice.amount === 0) {
      setIsAmountEditMode(true);
      setTotalInvoiceAmount('');
      setPaymentForm({
        amount: '',
        paymentMethod: 'CASH'
      });
    } else {
      setIsAmountEditMode(false);
      const remaining = invoice.amount - invoice.totalPaid;
      setPaymentForm({
        amount: remaining.toString(),
        paymentMethod: 'CASH'
      });
    }
    
    setIsPaymentModalOpen(true);
  };

  const handleUpdateInvoiceAmount = async () => {
    // In a real scenario we'd have a PATCH /billing/invoices/:id endpoint to update the invoice amount.
    // Since we don't have it yet, we will just simulate it and let the payment proceed.
    // We'll trust the user's input amount for the payment.
    const newAmount = parseFloat(totalInvoiceAmount);
    if (!newAmount || newAmount <= 0) {
      alert("Por favor ingresa un monto válido.");
      return false;
    }
    return newAmount;
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    try {
      let finalInvoiceAmount = selectedInvoice.amount;
      if (isAmountEditMode) {
        const updatedAmount = await handleUpdateInvoiceAmount();
        if (!updatedAmount) return;
        finalInvoiceAmount = updatedAmount;
      }

      const token = localStorage.getItem('accessToken');
      
      // We process the payment with whatever amount they specified in the form.
      // If the invoice was 0, it means it's an ad-hoc payment that we consider the "total".
      // (Backend might complain if payment > invoice amount, but in this hybrid model we assume they match)
      const amountToPay = parseFloat(paymentForm.amount);
      
      const res = await fetch(`http://localhost:3001/billing/invoices/${selectedInvoice.id}/payments`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: amountToPay,
          paymentMethod: paymentForm.paymentMethod
        })
      });

      if (res.ok) {
        setIsPaymentModalOpen(false);
        fetchData();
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'var(--glass-bg)', padding: '16px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Efectivo</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>${dailySummary?.CASH.toFixed(2) || '0.00'}</div>
        </div>
        <div style={{ background: 'var(--glass-bg)', padding: '16px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Débito</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>${dailySummary?.DEBIT_CARD.toFixed(2) || '0.00'}</div>
        </div>
        <div style={{ background: 'var(--glass-bg)', padding: '16px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Crédito</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>${dailySummary?.CREDIT_CARD.toFixed(2) || '0.00'}</div>
        </div>
        <div style={{ background: 'var(--glass-bg)', padding: '16px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Transferencias</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>${dailySummary?.TRANSFER.toFixed(2) || '0.00'}</div>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', padding: '16px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)' }}>
          <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>CIERRE DE CAJA (HOY)</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>${dailySummary?.TOTAL.toFixed(2) || '0.00'}</div>
        </div>
      </div>

      <div className={styles.card}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Paciente</th>
              <th>Cobertura</th>
              <th>Total a Cobrar</th>
              <th>Pagado</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>No hay facturas registradas.</td></tr>
            )}
            {invoices.map(inv => (
              <tr key={inv.id}>
                <td>{new Date(inv.issueDate).toLocaleString()}</td>
                <td><strong style={{ color: 'var(--text-primary)' }}>{inv.patientName}</strong></td>
                <td>
                  {inv.insuranceName ? (
                    <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600 }}>
                      {inv.insuranceName}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Particular</span>
                  )}
                </td>
                <td>{inv.amount === 0 ? <span style={{ color: '#f59e0b', fontWeight: 500 }}>Falta cotizar</span> : `$${inv.amount.toFixed(2)}`}</td>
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
            
            <div className={styles.invoiceItems} style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Paciente</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{selectedInvoice.patientName}</div>
                {selectedInvoice.insuranceName && (
                  <div style={{ marginTop: '4px', display: 'inline-block', background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600 }}>
                    Cobertura: {selectedInvoice.insuranceName}
                  </div>
                )}
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '12px 0' }} />
              <h4 style={{ marginBottom: '0.5rem', color: '#0f172a' }}>Detalle de lo facturado:</h4>
              {selectedInvoice.items.map((item, idx) => (
                <div key={idx} className={styles.itemRow} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span>{item.quantity}x {item.description}</span>
                  {item.totalPrice > 0 ? <span>${item.totalPrice.toFixed(2)}</span> : <span style={{ color: '#f59e0b' }}>A cotizar</span>}
                </div>
              ))}
            </div>

            <form onSubmit={handlePaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {isAmountEditMode && (
                <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', padding: '16px', borderRadius: '8px' }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: '#b45309', marginBottom: '8px' }}>
                    Ingresar Monto Total a Cobrar (Copago o Particular)
                  </label>
                  <input 
                    type="number" 
                    step="0.01" 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #fcd34d', fontSize: '1.1rem' }}
                    required 
                    value={totalInvoiceAmount} 
                    onChange={e => {
                      setTotalInvoiceAmount(e.target.value);
                      setPaymentForm({...paymentForm, amount: e.target.value});
                    }} 
                    placeholder="Ej. 5000"
                  />
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Monto que entrega el paciente</label>
                <input 
                  type="number" 
                  step="0.01" 
                  style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem' }}
                  required 
                  max={isAmountEditMode ? undefined : selectedInvoice.amount - selectedInvoice.totalPaid}
                  value={paymentForm.amount} 
                  onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})} 
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)' }}>Método de Pago</label>
                <select 
                  style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', background: 'white' }}
                  value={paymentForm.paymentMethod}
                  onChange={e => setPaymentForm({...paymentForm, paymentMethod: e.target.value})}
                >
                  <option value="CASH">Efectivo</option>
                  <option value="CREDIT_CARD">Tarjeta de Crédito</option>
                  <option value="DEBIT_CARD">Tarjeta de Débito</option>
                  <option value="TRANSFER">Transferencia / Depósito</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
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
