'use client';

import { useState } from 'react';
import { createReservation, isValidPhone } from '@/lib/supabase';

export function ReservationForm() {
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const phone = String(f.get('phone') || '');
    if (!isValidPhone(phone)) {
      setMsg({ type: 'error', text: 'Introduce un teléfono válido.' });
      return;
    }
    setLoading(true);
    setMsg(null);
    const payload = { name: String(f.get('name') || ''), email: String(f.get('email') || ''), phone, people: Number(f.get('people') || 1), date: String(f.get('date') || ''), time: String(f.get('time') || ''), notes: String(f.get('notes') || '') };
    const r = await createReservation(payload);
    setMsg({ type: r.ok ? 'success' : 'error', text: r.message });
    setLoading(false);
    if (r.ok) form.reset();
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="form-grid">
        <label>Nombre<input required name="name" placeholder="Nombre y apellidos" /></label>
        <label>Email<input required type="email" name="email" placeholder="correo@email.com" /></label>
        <label>Teléfono<input required name="phone" inputMode="tel" placeholder="+34 612 345 678" pattern="^(\+34\s?)?[6789][0-9\s]{8,}$" /></label>
        <label>Personas<input required name="people" type="number" min="1" max="30" defaultValue="2" /></label>
        <label>Fecha<input required name="date" type="date" /></label>
        <label>Hora<input required name="time" type="time" /></label>
      </div>
      <label>Notas<textarea name="notes" placeholder="Alergias, carrito, celebración o preferencia de mesa" /></label>
      {msg && <div className={`notice ${msg.type === 'error' ? 'notice-error' : 'notice-success'}`}>{msg.type === 'error' ? '❌ ' : '✅ '}{msg.text}</div>}
      <button className="btn btn-primary" disabled={loading}>{loading ? 'Enviando...' : 'Enviar reserva'}</button>
    </form>
  );
}
