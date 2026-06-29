'use client';

import React, { useState, useEffect } from 'react';
import styles from './page.module.css';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<'FINANCIAL' | 'OPERATIONAL' | 'INVENTORY'>('FINANCIAL');
  
  const [financialData, setFinancialData] = useState<any>(null);
  const [operationalData, setOperationalData] = useState<any>(null);
  const [inventoryData, setInventoryData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('accessToken');
        const headers = { Authorization: `Bearer ${token}` };
        
        const [finRes, opRes, invRes] = await Promise.all([
          fetch('http://localhost:3001/dashboard/reports/financial', { headers }),
          fetch('http://localhost:3001/dashboard/reports/operational', { headers }),
          fetch('http://localhost:3001/dashboard/reports/inventory', { headers })
        ]);

        if (finRes.ok) setFinancialData(await finRes.json());
        if (opRes.ok) setOperationalData(await opRes.json());
        if (invRes.ok) setInventoryData(await invRes.json());

      } catch (err) {
        console.error('Error fetching reports', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className={styles.container}>Cargando reportes...</div>;

  const renderFinancial = () => (
    <div className={styles.grid}>
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Ingresos Mensuales (Últimos 6 meses)</h3>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={financialData?.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <RechartsTooltip formatter={(value: any) => `$${Number(value).toFixed(2)}`} />
              <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} name="Ingresos" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Métodos de Pago</h3>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={financialData?.paymentMethodsStats}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                nameKey="name"
                label
              >
                {financialData?.paymentMethodsStats.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip formatter={(value: any) => `$${Number(value).toFixed(2)}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Deuda por Cobrar</h3>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
          <div className={styles.kpiLabel}>Total Pendiente</div>
          <div className={styles.kpi} style={{ color: '#ef4444' }}>
            ${financialData?.pendingDebt?.toFixed(2) || '0.00'}
          </div>
          <p style={{ color: '#64748b', marginTop: '1rem' }}>Dinero facturado pero no cobrado aún.</p>
        </div>
      </div>
    </div>
  );

  const renderOperational = () => (
    <div className={styles.grid}>
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Tasa de Asistencia</h3>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={operationalData?.attendanceStats} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} />
              <RechartsTooltip />
              <Bar dataKey="value" fill="#0ea5e9" radius={[0, 4, 4, 0]} name="Citas" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Profesionales más Activos</h3>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={operationalData?.topProfessionals}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="count"
                nameKey="name"
                label
              >
                {operationalData?.topProfessionals.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderInventory = () => (
    <div className={styles.grid}>
      <div className={styles.card} style={{ gridColumn: '1 / -1' }}>
        <h3 className={styles.cardTitle}>Top 5 Insumos Más Consumidos</h3>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={inventoryData?.topConsumedItems}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <RechartsTooltip />
              <Bar dataKey="quantity" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Unidades Consumidas" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Reportes y Estadísticas</h1>
        <p className={styles.subtitle}>Métricas de alto nivel para la toma de decisiones.</p>
      </div>

      <div className={styles.tabs}>
        <button 
          className={`${styles.tab} ${activeTab === 'FINANCIAL' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('FINANCIAL')}
        >
          Finanzas
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'OPERATIONAL' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('OPERATIONAL')}
        >
          Operativo y Clínico
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'INVENTORY' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('INVENTORY')}
        >
          Inventario
        </button>
      </div>

      {activeTab === 'FINANCIAL' && renderFinancial()}
      {activeTab === 'OPERATIONAL' && renderOperational()}
      {activeTab === 'INVENTORY' && renderInventory()}

    </div>
  );
}
