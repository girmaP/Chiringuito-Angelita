'use client';

import { getCurrentAdmin, supabase } from '@/lib/supabase';
import { useState } from 'react';

export function LoginForm() {
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email') || '').trim();
    const password = String(f.get('password') || '');
    setLoading(true);
    setMsg(null);

    if (!supabase) {
      setMsg({ type: 'error', text: 'No se pudo iniciar sesión. Revisa las claves de Supabase.' });
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMsg({ type: 'error', text: 'Email o contraseña incorrectos.' });
      setLoading(false);
      return;
    }

    const admin = await getCurrentAdmin();
    if (!admin) {
      await supabase.auth.signOut();
      setMsg({ type: 'error', text: 'Tu usuario existe, pero no tiene permisos de administrador.' });
      setLoading(false);
      return;
    }

    setMsg({ type: 'success', text: 'Acceso concedido. Entrando al panel...' });
    window.location.href = '/admin';
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>Email<input name="email" type="email" placeholder="admin@email.com" required /></label>
      <label>Contraseña<input name="password" type="password" required placeholder="Contraseña" /></label>
      {msg && <div className={`notice ${msg.type === 'error' ? 'notice-error' : 'notice-success'}`}>{msg.type === 'error' ? '❌ ' : '✅ '}{msg.text}</div>}
      <button className="btn btn-primary" disabled={loading}>{loading ? 'Entrando...' : 'Entrar al panel'}</button>
      <p className="small">El acceso está restringido a usuarios autorizados del restaurante.</p>
    </form>
  );
}
