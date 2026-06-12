import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { to, subject, body } = await request.json().catch(() => ({}));
  if (!to || !/^\S+@\S+\.\S+$/.test(String(to))) return NextResponse.json({ message: 'Email de destino no válido.' }, { status: 400 });
  if (!subject || !body) return NextResponse.json({ message: 'Faltan asunto o contenido del mensaje.' }, { status: 400 });
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || 'Chiringuito Angelita <onboarding@resend.dev>';
  if (!apiKey) {
    return NextResponse.json({ message: 'Respuesta guardada. Para enviar emails automáticos configura RESEND_API_KEY y RESEND_FROM_EMAIL.' }, { status: 202 });
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, text: body })
  });
  if (!res.ok) return NextResponse.json({ message: 'No se pudo enviar el email con el proveedor configurado.' }, { status: 502 });
  return NextResponse.json({ message: 'Email enviado correctamente.' });
}
