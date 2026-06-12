'use client';

import { useState } from 'react';
import { createReview } from '@/lib/supabase';

export function ReviewForm() {
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setLoading(true);
    setMsg(null);
    const r = await createReview({ author: String(f.get('author') || ''), email: String(f.get('email') || ''), rating: Number(f.get('rating') || 5), text: String(f.get('text') || '') });
    setMsg({ type: r.ok ? 'success' : 'error', text: r.message });
    setLoading(false);
    if (r.ok) {
      form.reset();
      window.dispatchEvent(new CustomEvent('angelita:reviews-updated'));
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="form-grid">
        <label>Nombre<input required name="author" placeholder="Tu nombre" /></label>
        <label>Email<input required type="email" name="email" placeholder="tu@email.com" /></label>
        <label>Valoración<select name="rating" defaultValue="5"><option value="5">5 estrellas</option><option value="4">4 estrellas</option><option value="3">3 estrellas</option><option value="2">2 estrellas</option><option value="1">1 estrella</option></select></label>
      </div>
      <label>Opinión<textarea required name="text" placeholder="Cuéntanos cómo ha sido tu experiencia" /></label>
      {msg && <div className={`notice ${msg.type === 'error' ? 'notice-error' : 'notice-success'}`}>{msg.type === 'error' ? '❌ ' : '✅ '}{msg.text}</div>}
      <button className="btn btn-primary" disabled={loading}>{loading ? 'Enviando...' : 'Enviar opinión'}</button>
      <p className="small">Tu opinión se publicará automáticamente.</p>
    </form>
  );
}
