import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || 'gpinegrad@gmail.com,admin@chiringuitoangelita.com')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export const isSupabaseConfigured = Boolean(url && anon && !url.includes('TU-PROYECTO'));
export const supabase = isSupabaseConfigured ? createClient(url!, anon!) : null;

export type ReservationPayload = { name: string; email: string; phone: string; people: number; date: string; time: string; notes?: string };
export type MessagePayload = { name: string; email: string; phone?: string; subject: string; message: string };

type ActionResult = { ok: boolean; offline?: boolean; message: string };

export function normalizePhone(phone: string) {
  return phone.replace(/\s+/g, '').trim();
}

export function isValidPhone(phone: string) {
  const clean = normalizePhone(phone);
  return /^(\+34)?[6789]\d{8}$/.test(clean) || /^\+\d{10,15}$/.test(clean);
}

function errorMessage(error?: { message?: string } | null, fallback = 'No se pudo completar la acción. Inténtalo de nuevo.') {
  if (!error?.message) return fallback;
  if (error.message.includes('permission denied') || error.message.includes('row-level security')) {
    return 'No se pudo guardar por permisos de Supabase. Revisa que el schema actualizado esté ejecutado completo.';
  }
  return error.message;
}

export async function createReservation(payload: ReservationPayload): Promise<ActionResult> {
  if (!isValidPhone(payload.phone)) return { ok: false, message: 'Introduce un teléfono válido.' };
  if (!supabase) return { ok: false, offline: true, message: 'No se pudo enviar la reserva ahora mismo. Llámanos por teléfono para reservar.' };
  const { error } = await supabase.from('reservations').insert({ ...payload, phone: normalizePhone(payload.phone), status: 'pending' });
  return error ? { ok: false, message: errorMessage(error) } : { ok: true, message: 'Reserva enviada correctamente.' };
}

export async function createMessage(payload: MessagePayload): Promise<ActionResult> {
  if (payload.phone && !isValidPhone(payload.phone)) return { ok: false, message: 'Introduce un teléfono válido.' };
  if (!supabase) return { ok: false, offline: true, message: 'No se pudo enviar el mensaje ahora mismo. Llámanos o escríbenos por Instagram.' };
  const { error } = await supabase.from('messages').insert({ ...payload, phone: payload.phone ? normalizePhone(payload.phone) : null, status: 'unread' });
  return error ? { ok: false, message: errorMessage(error) } : { ok: true, message: 'Mensaje enviado correctamente.' };
}

export async function uploadPublicImage(file: File, bucket = 'menu') {
  if (!supabase) return { ok: false, url: '', path: '', message: 'No se pudo subir la imagen ahora mismo.' };
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
  const path = `${Date.now()}-${safe}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type });
  if (error) return { ok: false, url: '', path, message: errorMessage(error, 'No se pudo subir la imagen.') };
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { ok: true, url: data.publicUrl, path, message: 'Imagen subida correctamente.' };
}

export async function createGalleryImage(payload: { url: string; alt: string; category: string; visible?: boolean }) {
  if (!supabase) return { ok: false, message: 'No se pudo guardar la imagen ahora mismo.' };
  const { error } = await supabase.from('gallery_images').insert({ url: payload.url, alt: payload.alt, category: payload.category, visible: payload.visible ?? true });
  return error ? { ok: false, message: errorMessage(error, 'No se pudo guardar la imagen.') } : { ok: true, message: 'Imagen guardada en galería.' };
}

export async function createReview(payload: { author: string; email: string; rating: number; text: string }): Promise<ActionResult> {
  if (!payload.email || !/^\S+@\S+\.\S+$/.test(payload.email)) return { ok: false, message: 'Introduce un correo válido.' };
  if (!supabase) return { ok: false, offline: true, message: 'No se pudo enviar la opinión ahora mismo. Inténtalo de nuevo más tarde.' };
  const { error } = await supabase.from('reviews').insert({ ...payload, visible: true });
  return error ? { ok: false, message: errorMessage(error) } : { ok: true, message: 'Opinión publicada correctamente.' };
}

async function makeUniqueSlug(base: string, currentId?: string) {
  if (!supabase) return base;
  let candidate = base || 'producto';
  for (let i = 1; i < 80; i++) {
    const query = supabase.from('menu_items').select('id,slug').eq('slug', candidate).maybeSingle();
    const { data, error } = await query;
    if (error || !data || data.id === currentId) return candidate;
    candidate = `${base}-${i + 1}`;
  }
  return `${base}-${Date.now()}`;
}

export async function saveMenuItem(payload: {
  name: string; slug: string; category: string; price: string; short_description: string; description: string;
  ingredients: string[]; allergens: string[]; tags: string[]; visible: boolean; featured: boolean; image_url?: string; id?: string;
}): Promise<ActionResult & { id?: string; slug?: string }> {
  if (!supabase) return { ok: false, offline: true, message: 'No se pudo guardar el producto ahora mismo.' };
  if (!payload.name.trim()) return { ok: false, message: 'El producto necesita un nombre.' };
  const baseSlug = (payload.slug || payload.name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'') || 'producto';
  const slug = await makeUniqueSlug(baseSlug, payload.id);
  const { data: category } = await supabase.from('menu_categories').select('id').eq('name', payload.category).maybeSingle();
  const numericPrice = Number(String(payload.price).replace('€','').replace(',','.').trim()) || null;
  const row = { name: payload.name, slug, category_id: category?.id ?? null, short_description: payload.short_description, description: payload.description, price: numericPrice, ingredients: payload.ingredients, allergens: payload.allergens, tags: payload.tags, visible: payload.visible, featured: payload.featured, updated_at: new Date().toISOString() };
  const { data, error } = payload.id
    ? await supabase.from('menu_items').update(row).eq('id', payload.id).select('id,slug').single()
    : await supabase.from('menu_items').insert(row).select('id,slug').single();
  if (error) return { ok:false, message:errorMessage(error,'No se pudo guardar el producto.') };
  if (payload.image_url && data?.id) {
    await supabase.from('menu_item_images').delete().eq('menu_item_id', data.id).eq('is_primary', true);
    await supabase.from('menu_item_images').insert({ menu_item_id:data.id, url:payload.image_url, alt:payload.name, is_primary:true });
  }
  return { ok:true, id: data?.id, slug: data?.slug || slug, message:'Producto guardado correctamente.' };
}

export async function setMenuItemVisibility(id: string, visible: boolean): Promise<ActionResult> {
  if (!supabase) return { ok:false, message:'No se pudo cambiar la visibilidad ahora mismo.' };
  const { error } = await supabase.from('menu_items').update({ visible, updated_at:new Date().toISOString() }).eq('id', id);
  return error ? { ok:false, message:errorMessage(error,'No se pudo cambiar la visibilidad.') } : { ok:true, message: visible ? 'Producto visible en la web.' : 'Producto oculto de la web.' };
}

export async function saveReviewReply(id: string, reply: string): Promise<ActionResult> {
  if (!supabase) return { ok:false, message:'No se pudo guardar la respuesta ahora mismo.' };
  const { error } = await supabase.from('reviews').update({ restaurant_reply: reply, updated_at:new Date().toISOString() }).eq('id', id);
  return error ? { ok:false, message:errorMessage(error,'No se pudo guardar la respuesta.') } : { ok:true, message:'Respuesta guardada. Usa el botón de email para avisar al cliente.' };
}

export async function saveDailyMenu(payload: {title:string;description:string;price:string;visible:boolean}): Promise<ActionResult> {
  if (!supabase) return { ok:false, message:'No se pudo guardar el menú ahora mismo.' };
  const today = new Date().toISOString().slice(0,10);
  const price = Number(payload.price.replace(',','.')) || null;
  const { error } = await supabase.from('daily_menus').upsert({ available_date:today, title:payload.title, description:payload.description, price, visible:payload.visible }, { onConflict:'available_date' });
  return error ? { ok:false, message:errorMessage(error,'No se pudo guardar el menú del día.') } : { ok:true, message: payload.visible ? 'Menú del día actualizado y visible.' : 'Menú del día actualizado y oculto de la web.' };
}



export async function updateReservationStatus(id: string, status: 'pending' | 'confirmed' | 'cancelled' | 'completed'): Promise<ActionResult> {
  if (!supabase) return { ok:false, message:'No se pudo actualizar la reserva ahora mismo.' };
  const { error } = await supabase.from('reservations').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
  return error ? { ok:false, message:errorMessage(error,'No se pudo actualizar la reserva.') } : { ok:true, message:'Reserva actualizada correctamente.' };
}

export async function updateMessageStatus(id: string, status: 'unread' | 'read' | 'archived'): Promise<ActionResult> {
  if (!supabase) return { ok:false, message:'No se pudo actualizar el mensaje ahora mismo.' };
  const { error } = await supabase.from('messages').update({ status }).eq('id', id);
  return error ? { ok:false, message:errorMessage(error,'No se pudo actualizar el mensaje.') } : { ok:true, message:'Mensaje actualizado correctamente.' };
}

export async function sendClientEmail(payload: { to: string; subject: string; body: string }): Promise<ActionResult> {
  try {
    const response = await fetch('/api/send-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return { ok:false, message:data.message || 'No se pudo enviar el email.' };
    return { ok:true, message:data.message || 'Email enviado correctamente.' };
  } catch {
    return { ok:false, message:'No se pudo contactar con el servicio de email.' };
  }
}

export async function getCurrentAdmin() {
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const email = (user.email || '').toLowerCase();
  const { data: profile } = await supabase.from('profiles').select('role,email,full_name').eq('id', user.id).maybeSingle();
  if (profile && ['super_admin', 'admin', 'editor'].includes(profile.role)) return { user, profile };
  if (adminEmails.includes(email)) return { user, profile: { role: 'super_admin', email, full_name: 'Administrador' } };
  return null;
}
