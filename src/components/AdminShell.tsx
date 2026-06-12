'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { supabase, getCurrentAdmin } from '@/lib/supabase';

const nav = [
  ['Resumen', '/admin'],
  ['Reservas', '/admin/reservas'],
  ['Mensajes y opiniones', '/admin/mensajes'],
  ['Carta', '/admin/carta'],
  ['Menú del día', '/admin/menu-dia'],
  ['Ajustes', '/admin/ajustes'],
  ['Ver web', '/'],
];

export function AdminShell({ children, title, description }: { children: React.ReactNode; title: string; description?: string }) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const admin = await getCurrentAdmin();
      if (!alive) return;
      if (!admin) {
        window.location.href = '/login';
        return;
      }
      setAllowed(true);
    })();
    return () => { alive = false; };
  }, []);

  async function logout() {
    await supabase?.auth.signOut();
    window.location.href = '/login';
  }

  if (allowed !== true) {
    return <div className="admin-main"><div className="admin-card"><h1 className="serif">Comprobando acceso</h1><p>Validando permisos del restaurante.</p></div></div>;
  }

  return <div className="admin-layout">
    <aside className="admin-sidebar">
      <Image src="/assets/logo-chiringuito-angelita.png" width={105} height={105} alt="Logo Chiringuito Angelita" />
      <h2 className="serif">Angelita</h2>
      <p className="small" style={{ color: '#ecdcbf' }}>Panel operativo para gestionar la web del restaurante.</p>
      <nav>
        {nav.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
        <button className="admin-link-button" onClick={logout}>Cerrar sesión</button>
      </nav>
    </aside>
    <main className="admin-main">
      <div className="admin-page-head">
        <div>
          <div className="eyebrow">Panel de gestión</div>
          <h1 className="title" style={{ margin: '4px 0 0' }}>{title}</h1>
          {description && <p className="lead" style={{ marginTop: 8 }}>{description}</p>}
        </div>
      </div>
      {children}
    </main>
  </div>;
}
