'use client';

import { useState } from 'react';
import { createMessage, isValidPhone } from '@/lib/supabase';

export function ContactForm() {
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const phone = String(f.get('phone') || '');
    if (phone && !isValidPhone(phone)) {
      setMsg({ type: 'error', text: 'Introduce un teléfono válido.' });
      return;
    }
    setLoading(true);
    setMsg(null);
    const r = await createMessage({ name: String(f.get('name') || ''), email: String(f.get('email') || ''), phone, subject: String(f.get('subject') || 'Consulta web'), message: String(f.get('message') || '') });
    setMsg({ type: r.ok ? 'success' : 'error', text: r.message });
    setLoading(false);
    if (r.ok) form.reset();
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="form-grid"><label>Nombre<input required name="name" /></label><label>Email<input required type="email" name="email" /></label></div>
      <label>Teléfono<input name="phone" inputMode="tel" placeholder="+34 612 345 678" pattern="^(\+34\s?)?[6789][0-9\s]{8,}$" /></label>
      <label>Asunto<input required name="subject" defaultValue="Consulta web" /></label>
      <label>Mensaje<textarea required name="message" /></label>
      {msg && <div className={`notice ${msg.type === 'error' ? 'notice-error' : 'notice-success'}`}>{msg.type === 'error' ? '❌ ' : '✅ '}{msg.text}</div>}
      <button className="btn btn-primary" disabled={loading}>{loading ? 'Enviando...' : 'Enviar mensaje'}</button>
    </form>
  );
}
