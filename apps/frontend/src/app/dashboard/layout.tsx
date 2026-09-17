'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { parseJwt } from '../../lib/auth';
import styles from './layout.module.css';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
    } else {
      const decoded = parseJwt(token);
      if (decoded && decoded.role) {
        setUserRole(decoded.role);
        setIsAuthenticated(true);
      } else {
        router.push('/login');
      }
    }
  }, [router]);

  useEffect(() => {
    if (userRole && pathname !== '/dashboard') {
      const isAllowed = navLinks.some(link => pathname.startsWith(link.href) && link.roles.includes(userRole));
      if (!isAllowed) {
        router.push('/dashboard');
      }
    }
  }, [pathname, userRole, router]);

  if (!isAuthenticated) return null;

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  };

  // RBAC Navigation Configuration
  const navLinks = [
    { href: '/dashboard', label: 'Inicio', roles: ['ADMIN', 'ORGANIZATION_OWNER', 'RECEPTIONIST', 'PROFESSIONAL'] },
    { href: '/dashboard/patients', label: 'Pacientes', roles: ['ADMIN', 'ORGANIZATION_OWNER', 'RECEPTIONIST', 'PROFESSIONAL'] },
    { href: '/dashboard/appointments', label: 'Agenda / Citas', roles: ['ADMIN', 'ORGANIZATION_OWNER', 'RECEPTIONIST', 'PROFESSIONAL'] },
    { href: '/dashboard/communications', label: 'Comunicaciones', roles: ['ADMIN', 'ORGANIZATION_OWNER', 'RECEPTIONIST'] },
    { href: '/dashboard/billing', label: 'Facturación y Caja', roles: ['ADMIN', 'ORGANIZATION_OWNER', 'RECEPTIONIST'] },
    { href: '/dashboard/reports', label: 'Reportes y Estadísticas', roles: ['ADMIN', 'ORGANIZATION_OWNER'] },
    { href: '/dashboard/organization', label: 'Organización', roles: ['ADMIN', 'ORGANIZATION_OWNER'] },
    { href: '/dashboard/inventory', label: 'Inventario', roles: ['ADMIN', 'ORGANIZATION_OWNER'] },
  ];

  const allowedLinks = navLinks.filter(link => userRole && link.roles.includes(userRole));

  return (
    <div className={styles.dashboardContainer}>
      <aside className={styles.sidebar}>
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <Link href="/dashboard" className={styles.logo} style={{ margin: 0, padding: 0 }}>GesMédico</Link>
          <div style={{ marginTop: '8px', fontSize: '0.75rem', color: 'var(--primary-light)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Rol: {userRole}
          </div>
        </div>
        <nav className={styles.nav}>
          {allowedLinks.map(link => (
            <Link 
              key={link.href}
              href={link.href} 
              className={`${styles.navLink} ${pathname === link.href || (link.href !== '/dashboard' && pathname.startsWith(link.href)) ? styles.navLinkActive : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className={styles.mainContent}>
        <header className={styles.topbar}>
          <div style={{ flex: 1 }}></div>
          <button onClick={handleLogout} className={styles.logoutBtn}>Cerrar Sesión</button>
        </header>
        {children}
      </main>
    </div>
  );
}
