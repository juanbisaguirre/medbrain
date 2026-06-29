'use client';

import React, { useEffect, useState } from 'react';
import styles from './page.module.css';
import { Button } from '../../../components/ui/Button';

interface Batch {
  id: string;
  batchNumber: string;
  expirationDate: string;
  currentQuantity: number;
  warehouseName: string;
  warehouseId: string;
}

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  minStockLevel: number;
  totalStock: number;
  basePrice?: number;
  batches: Batch[];
}

interface Warehouse {
  id: string;
  name: string;
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [consumeModalOpen, setConsumeModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  
  // Form State
  const [consumeWarehouseId, setConsumeWarehouseId] = useState('');
  const [consumeQuantity, setConsumeQuantity] = useState(1);
  const [consumeError, setConsumeError] = useState('');

  const fetchInventory = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('http://localhost:3000/inventory/items', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Error al cargar inventario');
      const data = await res.json();
      setItems(data);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('http://localhost:3000/inventory/warehouses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Error al cargar almacenes');
      const data = await res.json();
      setWarehouses(data);
      if (data.length > 0) {
        setConsumeWarehouseId(data[0].id);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    Promise.all([fetchInventory(), fetchWarehouses()]).finally(() => setLoading(false));
  }, []);

  const handleOpenConsumeModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setConsumeQuantity(1);
    setConsumeError('');
    setConsumeModalOpen(true);
  };

  const handleConsumeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setConsumeError('');

    if (!selectedItem || !consumeWarehouseId || consumeQuantity <= 0) {
      setConsumeError('Por favor verifica los datos ingresados.');
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch('http://localhost:3000/inventory/consume', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          itemId: selectedItem.id,
          warehouseId: consumeWarehouseId,
          quantity: Number(consumeQuantity)
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Error al consumir stock');
      }

      setConsumeModalOpen(false);
      fetchInventory(); // Reload inventory
    } catch (err: any) {
      setConsumeError(err.message);
    }
  };

  if (loading) return <div className={styles.container}>Cargando...</div>;
  if (error) return <div className={styles.container}>Error: {error}</div>;

  const handleUpdatePrice = async (itemId: string, newPrice: string) => {
    try {
      const token = localStorage.getItem('accessToken');
      await fetch(`http://localhost:3001/inventory/items/${itemId}/price`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ basePrice: parseFloat(newPrice) })
      });
      // Optionally show a toast
    } catch (err) {
      console.error('Failed to update price', err);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Inventario General</h1>
      </header>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Artículo</th>
              <th>Precio Base ($)</th>
              <th>Lotes Disponibles</th>
              <th>Stock Total</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemName}>{item.name}</span>
                    <span className={styles.itemSku}>SKU: {item.sku} | Cat: {item.category}</span>
                  </div>
                </td>
                <td>
                  <input 
                    type="number" 
                    step="0.01" 
                    defaultValue={item.basePrice || 0}
                    style={{ width: '80px', padding: '0.25rem', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                    onBlur={(e) => handleUpdatePrice(item.id, e.target.value)}
                  />
                </td>
                <td>
                  {item.batches.length === 0 ? (
                    <span style={{ color: '#94a3b8' }}>Sin lotes activos</span>
                  ) : (
                    <div className={styles.batchList}>
                      {item.batches.map(batch => (
                        <div key={batch.id} className={styles.batchItem}>
                          <div className={styles.batchDetail}>
                            <span className={styles.batchLabel}>Lote:</span> {batch.batchNumber}
                          </div>
                          <div className={styles.batchDetail}>
                            <span className={styles.batchLabel}>Expira:</span> {new Date(batch.expirationDate).toLocaleDateString()}
                          </div>
                          <div className={styles.batchDetail}>
                            <span className={styles.batchLabel}>Cant:</span> {batch.currentQuantity}
                          </div>
                          <div className={styles.batchDetail} style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#64748b' }}>
                            {batch.warehouseName}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </td>
                <td>
                  <span className={`${styles.totalStock} ${item.totalStock < item.minStockLevel ? styles.lowStock : ''}`}>
                    {item.totalStock}
                  </span>
                </td>
                <td>
                  <Button 
                    variant="primary" 
                    onClick={() => handleOpenConsumeModal(item)}
                    disabled={item.totalStock === 0}
                  >
                    Consumir
                  </Button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                  No hay artículos en el inventario.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {consumeModalOpen && selectedItem && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>Consumir: {selectedItem.name}</h2>
            {consumeError && <div className={styles.errorMsg}>{consumeError}</div>}
            
            <form onSubmit={handleConsumeSubmit}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Almacén / Bodega</label>
                <select 
                  className={styles.select}
                  value={consumeWarehouseId}
                  onChange={(e) => setConsumeWarehouseId(e.target.value)}
                  required
                >
                  {warehouses.map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Cantidad a Consumir</label>
                <input 
                  type="number" 
                  min="1" 
                  max={selectedItem.totalStock}
                  className={styles.input}
                  value={consumeQuantity}
                  onChange={(e) => setConsumeQuantity(Number(e.target.value))}
                  required
                />
              </div>

              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
                El método FEFO consumirá automáticamente las unidades de los lotes que vencen primero.
              </p>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setConsumeModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className={styles.submitBtn}>
                  Confirmar Consumo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
