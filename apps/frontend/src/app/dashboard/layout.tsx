'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import styles from './layout.module.css';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  if (!isAuthenticated) return null;

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  };

  return (
    <div className={styles.dashboardContainer}>
      <aside className={styles.sidebar}>
        <Link href="/dashboard" className={styles.logo}>GesMédico</Link>
        <nav className={styles.nav}>
          <Link 
            href="/dashboard" 
            className={`${styles.navLink} ${pathname === '/dashboard' ? styles.navLinkActive : ''}`}
          >
            Inicio
          </Link>
          <Link 
            href="/dashboard/patients" 
            className={`${styles.navLink} ${pathname.startsWith('/dashboard/patients') ? styles.navLinkActive : ''}`}
          >
            Pacientes
          </Link>
          <Link 
            href="/dashboard/calendar" 
            className={`${styles.navLink} ${pathname.startsWith('/dashboard/calendar') ? styles.navLinkActive : ''}`}
          >
            Agenda / Citas
          </Link>
          <Link 
            href="/dashboard/communications" 
            className={`${styles.navLink} ${pathname.startsWith('/dashboard/communications') ? styles.navLinkActive : ''}`}
          >
            Comunicaciones
          </Link>
          <Link 
            href="/dashboard/billing" 
            className={`${styles.navLink} ${pathname.startsWith('/dashboard/billing') ? styles.navLinkActive : ''}`}
          >
            Facturación y Caja
          </Link>
          <Link 
            href="/dashboard/reports" 
            className={`${styles.navLink} ${pathname.startsWith('/dashboard/reports') ? styles.navLinkActive : ''}`}
          >
            Reportes y Estadísticas
          </Link>
          <Link 
            href="/dashboard/organization" 
            className={`${styles.navLink} ${pathname.startsWith('/dashboard/organization') ? styles.navLinkActive : ''}`}
          >
            Organización
          </Link>
          <Link 
            href="/dashboard/inventory" 
            className={`${styles.navLink} ${pathname.startsWith('/dashboard/inventory') ? styles.navLinkActive : ''}`}
          >
            Inventario
          </Link>
        </nav>
      </aside>

      <main className={styles.mainContent}>
        <header className={styles.topbar}>
          <button onClick={handleLogout} className={styles.logoutBtn}>Cerrar Sesión</button>
        </header>
        {children}
      </main>
    </div>
  );
}
