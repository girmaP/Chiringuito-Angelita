'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Link from 'next/link';
import { allergens, categories as fallbackCategories, menuItems as fallbackMenuItems } from '@/data/content';
import { saveDailyMenu, saveMenuItem, saveReviewReply, sendClientEmail, setMenuItemVisibility, supabase, updateMessageStatus, updateReservationStatus, uploadPublicImage } from '@/lib/supabase';

type Msg = { type: 'error' | 'success' | 'info'; text: string } | null;
function Notice({ msg }: { msg: Msg }) {
  if (!msg) return null;
  return <div className={`notice ${msg.type === 'error' ? 'notice-error' : msg.type === 'success' ? 'notice-success' : ''}`}>{msg.type === 'error' ? '❌ ' : msg.type === 'success' ? '✅ ' : 'ℹ️ '}{msg.text}</div>;
}

const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const toPrice = (value: any) => typeof value === 'number' ? euro.format(value) : String(value || '');
const toSlug = (v: string) => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const splitList = (v: FormDataEntryValue | null) => String(v || '').split(',').map(s => s.trim()).filter(Boolean);

type AdminItem = { id?: string; slug: string; name: string; category: string; price: string; short: string; long: string; ingredients: string[]; allergens: string[]; tags: string[]; images: string[]; visible?: boolean; featured?: boolean; created_at?: string };
type Reservation = { id: string; name: string; email: string; phone: string; people: number; date: string; time: string; status: 'pending'|'confirmed'|'cancelled'|'completed'; notes?: string; created_at: string };
type Message = { id: string; name: string; email: string; phone?: string | null; subject: string; message: string; status: 'unread'|'read'|'archived'; restaurant_reply?: string | null; created_at: string };
type ReviewRow = { id: string; author: string; email: string; rating: number; text: string; restaurant_reply?: string | null; created_at: string };

async function loadItems(): Promise<{ items: AdminItem[]; categories: string[] }> {
  if (!supabase) return { items: fallbackMenuItems.map((i, index) => ({ ...i, visible: true, short: i.short, long: i.long, created_at: String(index) })), categories: fallbackCategories };
  const [{ data: cats }, { data, error }] = await Promise.all([
    supabase.from('menu_categories').select('id,name,sort_order').order('sort_order', { ascending: true }),
    supabase.from('menu_items').select('id,category_id,name,slug,short_description,description,price,ingredients,allergens,tags,visible,featured,created_at,menu_categories(name),menu_item_images(url,is_primary,sort_order)').order('created_at', { ascending: false })
  ]);
  const catsNames = cats?.map((c: any) => c.name) || fallbackCategories;
  if (error) return { items: [], categories: catsNames };
  const rows = data?.map((i: any) => ({
    id: i.id,
    slug: i.slug,
    name: i.name,
    category: i.menu_categories?.name || catsNames[0] || 'Carta',
    price: toPrice(i.price),
    short: i.short_description || '',
    long: i.description || '',
    ingredients: i.ingredients || [],
    allergens: i.allergens || [],
    tags: i.tags || [],
    images: (i.menu_item_images || []).sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((img: any) => img.url),
    visible: Boolean(i.visible),
    featured: Boolean(i.featured),
    created_at: i.created_at
  })) || [];
  return { items: rows, categories: catsNames };
}

export function DashboardAdmin() {
  const [stats, setStats] = useState({ pendingReservations: 0, unreadMessages: 0, unansweredReviews: 0, hiddenItems: 0, activeMenu: false });
  const [msg, setMsg] = useState<Msg>(null);
  useEffect(() => {
    (async () => {
      if (!supabase) { setMsg({ type:'error', text:'Supabase no está configurado en .env.local.' }); return; }
      const today = new Date().toISOString().slice(0, 10);
      const [r, m, v, i, d] = await Promise.all([
        supabase.from('reservations').select('id', { count:'exact', head:true }).eq('status','pending'),
        supabase.from('messages').select('id', { count:'exact', head:true }).eq('status','unread'),
        supabase.from('reviews').select('id', { count:'exact', head:true }).is('restaurant_reply', null),
        supabase.from('menu_items').select('id', { count:'exact', head:true }).eq('visible', false),
        supabase.from('daily_menus').select('visible').eq('available_date', today).maybeSingle()
      ]);
      const firstError = r.error || m.error || v.error || i.error || d.error;
      if (firstError) setMsg({ type:'error', text:firstError.message });
      setStats({ pendingReservations: r.count || 0, unreadMessages: m.count || 0, unansweredReviews: v.count || 0, hiddenItems: i.count || 0, activeMenu: Boolean(d.data?.visible) });
    })();
  }, []);
  return <div className="grid" style={{ gap: 24 }}>
    <Notice msg={msg}/>
    <div className="grid review-grid">
      <div className="admin-card"><div className="eyebrow">Reservas pendientes</div><h2>{stats.pendingReservations}</h2><p>Valor: saber qué mesas necesitan confirmación para evitar despistes y overbooking.</p><Link className="btn btn-outline" href="/admin/reservas">Gestionar</Link></div>
      <div className="admin-card"><div className="eyebrow">Mensajes sin leer</div><h2>{stats.unreadMessages}</h2><p>Valor: centralizar consultas para que ningún cliente quede sin respuesta.</p><Link className="btn btn-outline" href="/admin/mensajes">Responder</Link></div>
      <div className="admin-card"><div className="eyebrow">Opiniones sin respuesta</div><h2>{stats.unansweredReviews}</h2><p>Valor: cuidar la reputación pública y responder a clientes desde el panel.</p><Link className="btn btn-outline" href="/admin/mensajes">Ver opiniones</Link></div>
      <div className="admin-card"><div className="eyebrow">Menú del día</div><h2>{stats.activeMenu ? 'Activo' : 'Oculto'}</h2><p>Valor: publicar o retirar el menú diario sin llamar al desarrollador.</p><Link className="btn btn-outline" href="/admin/menu-dia">Editar</Link></div>
    </div>
  </div>;
}

export function ReservationsAdmin() {
  const [msg,setMsg]=useState<Msg>(null); const [rows,setRows]=useState<Reservation[]>([]); const [query,setQuery]=useState(''); const [status,setStatus]=useState('all'); const [date,setDate]=useState('');
  async function refresh(){ if(!supabase){setMsg({type:'error',text:'Supabase no está configurado.'});return;} let q=supabase.from('reservations').select('*').order('date',{ascending:true}).order('time',{ascending:true}); if(status!=='all') q=q.eq('status',status); if(date) q=q.eq('date',date); const {data,error}=await q; if(error)setMsg({type:'error',text:error.message}); else setRows(data||[]); }
  useEffect(()=>{refresh();},[status,date]);
  const shown=rows.filter(r=>!query.trim() || `${r.name} ${r.email} ${r.phone}`.toLowerCase().includes(query.toLowerCase()));
  async function change(id:string,next:Reservation['status']){const r=await updateReservationStatus(id,next);setMsg({type:r.ok?'success':'error',text:r.message}); if(r.ok)refresh();}
  return <div className="grid" style={{gap:24}}>
    <div className="admin-note"><strong>Para qué sirve:</strong> cambiar estados permite separar reservas nuevas, confirmadas, canceladas y ya atendidas. Así el restaurante sabe qué revisar hoy y conserva histórico.</div>
    <div className="admin-card"><h2 className="serif">Reservas recibidas</h2><Notice msg={msg}/><div className="admin-toolbar"><input placeholder="Buscar nombre, email o teléfono" value={query} onChange={e=>setQuery(e.target.value)}/><input type="date" value={date} onChange={e=>setDate(e.target.value)}/><select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">Todos los estados</option><option value="pending">Pendientes</option><option value="confirmed">Confirmadas</option><option value="cancelled">Canceladas</option><option value="completed">Completadas</option></select></div><div className="table-scroll"><table className="table"><thead><tr><th>Cliente</th><th>Contacto</th><th>Reserva</th><th>Estado</th><th>Notas</th></tr></thead><tbody>{shown.map(r=><tr key={r.id}><td><strong>{r.name}</strong><br/><span className="small">{new Date(r.created_at).toLocaleString('es-ES')}</span></td><td>{r.email}<br/>{r.phone}</td><td>{r.people} personas<br/>{r.date} · {r.time}</td><td><select value={r.status} onChange={e=>change(r.id,e.target.value as Reservation['status'])}><option value="pending">Pendiente</option><option value="confirmed">Confirmada</option><option value="cancelled">Cancelada</option><option value="completed">Completada</option></select></td><td>{r.notes||'—'}</td></tr>)}</tbody></table></div>{!shown.length&&<div className="empty">No hay reservas con esos criterios.</div>}</div>
  </div>;
}

export function MessagesAdmin(){
  const[msg,setMsg]=useState<Msg>(null);const[rows,setRows]=useState<Message[]>([]);const[response,setResponse]=useState<Record<string,string>>({}); const [filter,setFilter]=useState('all');
  async function refresh(){if(!supabase){setMsg({type:'error',text:'Supabase no está configurado.'});return;}let q=supabase.from('messages').select('*').order('created_at',{ascending:false}); if(filter!=='all') q=q.eq('status',filter); const{data,error}=await q;if(error)setMsg({type:'error',text:error.message});else setRows(data||[])}
  useEffect(()=>{refresh();},[filter]);
  async function mark(id:string,status:Message['status']){const r=await updateMessageStatus(id,status);setMsg({type:r.ok?'success':'error',text:r.message});if(r.ok)refresh()}
  async function answer(m:Message){const text=response[m.id];if(!text?.trim()){setMsg({type:'error',text:'Escribe una respuesta antes de guardar.'});return} const mail=await sendClientEmail({to:m.email,subject:`Respuesta a tu consulta - Chiringuito Angelita`,body:`Hola ${m.name},\n\n${text}\n\nChiringuito Angelita`}); setMsg({type:mail.ok?'success':'error',text:mail.message}); if(mail.ok) mark(m.id,'read')}
  return <div className="admin-card"><h2 className="serif">Mensajes</h2><p className="lead">Valor: convierte el formulario de contacto en una bandeja de trabajo. Filtra pendientes, responde y marca consultas gestionadas.</p><Notice msg={msg}/><div className="admin-toolbar"><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Todos</option><option value="unread">No leídos</option><option value="read">Leídos</option><option value="archived">Archivados</option></select></div><div className="table-scroll"><table className="table"><thead><tr><th>Cliente</th><th>Consulta</th><th>Estado</th><th>Responder</th></tr></thead><tbody>{rows.map(m=><tr key={m.id}><td><strong>{m.name}</strong><br/>{m.email}<br/>{m.phone||''}</td><td><strong>{m.subject}</strong><br/>{m.message}</td><td><select value={m.status} onChange={e=>mark(m.id,e.target.value as Message['status'])}><option value="unread">No leído</option><option value="read">Leído</option><option value="archived">Archivado</option></select></td><td><textarea value={response[m.id]||''} onChange={e=>setResponse({...response,[m.id]:e.target.value})} placeholder="Respuesta para el cliente"/><button className="btn btn-outline" type="button" onClick={()=>answer(m)}>Guardar y enviar email</button></td></tr>)}</tbody></table></div>{!rows.length&&<div className="empty">No hay mensajes en esta vista.</div>}</div>;
}

export function ReviewsAdmin(){
  const[msg,setMsg]=useState<Msg>(null);const[rows,setRows]=useState<ReviewRow[]>([]);const[reply,setReply]=useState<Record<string,string>>({}); const [sort,setSort]=useState('new');
  async function refresh(){if(!supabase){setMsg({type:'error',text:'Supabase no está configurado.'});return;}const asc=sort==='old';const{data,error}=await supabase.from('reviews').select('*').order(sort==='rating'?'rating':'created_at',{ascending:asc});if(error)setMsg({type:'error',text:error.message});else setRows(data||[])}
  useEffect(()=>{refresh();},[sort]);
  async function save(r:ReviewRow){const text=reply[r.id] ?? r.restaurant_reply ?? ''; if(!text.trim()){setMsg({type:'error',text:'Escribe una respuesta antes de guardar.'});return;} const saved=await saveReviewReply(r.id,text); setMsg({type:saved.ok?'success':'error',text:saved.message}); if(saved.ok){await sendClientEmail({to:r.email,subject:'Respuesta a tu opinión - Chiringuito Angelita',body:`Hola ${r.author},\n\nGracias por tu opinión. El restaurante ha respondido:\n\n${text}\n\nChiringuito Angelita`}); refresh();}}
  const avg=rows.length?(rows.reduce((s,r)=>s+r.rating,0)/rows.length).toFixed(1):'0';
  return <div className="admin-card"><h2 className="serif">Opiniones</h2><p className="lead">Valor: permite cuidar la reputación del restaurante. Las opiniones no se eliminan; se responden de forma transparente.</p><Notice msg={msg}/><div className="admin-toolbar"><div><strong>Media:</strong> {avg} ★ · <strong>Total:</strong> {rows.length}</div><select value={sort} onChange={e=>setSort(e.target.value)}><option value="new">Más recientes</option><option value="old">Más antiguas</option><option value="rating">Mejor valoración</option></select></div><div className="table-scroll"><table className="table"><thead><tr><th>Cliente</th><th>Opinión</th><th>Respuesta</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td><strong>{r.author}</strong><br/>{r.email}<br/>{'★'.repeat(r.rating)}</td><td>{r.text}</td><td><textarea defaultValue={r.restaurant_reply||''} onChange={e=>setReply({...reply,[r.id]:e.target.value})} placeholder="Respuesta pública del restaurante"/><button className="btn btn-outline" type="button" onClick={()=>save(r)}>Guardar respuesta</button></td></tr>)}</tbody></table></div>{!rows.length&&<div className="empty">Todavía no hay opiniones.</div>}</div>;
}

export function MenuAdmin(){
  const[msg,setMsg]=useState<Msg>(null);const[imageMsg,setImageMsg]=useState<Msg>(null);const[url,setUrl]=useState('');const[items,setItems]=useState<AdminItem[]>([]);const[cats,setCats]=useState<string[]>(fallbackCategories);const[editing,setEditing]=useState<AdminItem|null>(null);const[saving,setSaving]=useState(false);const[query,setQuery]=useState('');const[sort,setSort]=useState('az');
  async function refresh(){const loaded=await loadItems();setItems(loaded.items);setCats(loaded.categories)} useEffect(()=>{refresh()},[]);
  const shown=useMemo(()=>{const q=query.trim().toLowerCase();return [...items].filter(i=>!q||i.name.toLowerCase().includes(q)).sort((a,b)=>{if(sort==='za')return b.name.localeCompare(a.name);if(sort==='new')return String(b.created_at||'').localeCompare(String(a.created_at||''));if(sort==='old')return String(a.created_at||'').localeCompare(String(b.created_at||''));if(sort==='price')return (Number(a.price.replace(/[^0-9,.-]/g,'').replace(',','.'))||0)-(Number(b.price.replace(/[^0-9,.-]/g,'').replace(',','.'))||0);return a.name.localeCompare(b.name)})},[items,query,sort]);
  async function onFile(e:ChangeEvent<HTMLInputElement>){const file=e.target.files?.[0];if(!file)return;setImageMsg({type:'info',text:'Subiendo imagen...'});const r=await uploadPublicImage(file,'menu');setImageMsg({type:r.ok?'success':'error',text:r.message});if(r.url)setUrl(r.url)}
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const f=new FormData(form);setSaving(true);setMsg(null);const name=String(f.get('name')||'').trim();const r=await saveMenuItem({id:editing?.id,name,slug:String(f.get('slug')||toSlug(name)),category:String(f.get('category')||cats[0]),price:String(f.get('price')||''),short_description:String(f.get('short')||''),description:String(f.get('long')||''),ingredients:splitList(f.get('ingredients')),tags:splitList(f.get('tags')),allergens:f.getAll('allergens').map(String),visible:Boolean(f.get('visible')),featured:Boolean(f.get('featured')),image_url:url||editing?.images?.[0]||undefined});setSaving(false);setMsg({type:r.ok?'success':'error',text:r.message});if(r.ok){form.reset();setEditing(null);setUrl('');await refresh()}}
  async function toggle(item:AdminItem){if(!item.id){setMsg({type:'error',text:'Este producto no está guardado.'});return}const next=!item.visible;const r=await setMenuItemVisibility(item.id,next);setMsg({type:r.ok?'success':'error',text:r.message});if(r.ok)setItems(prev=>prev.map(x=>x.id===item.id?{...x,visible:next}:x))}
  return <div className="grid" style={{gap:24}}>
    <div className="admin-note"><strong>Para qué sirve:</strong> mantener precios, alérgenos, platos agotados y destacados sin tocar código. Ocultar un plato evita mostrar productos que no se sirven ese día.</div>
    <div className="admin-card"><h2 className="serif">{editing?`Editar ${editing.name}`:'Nuevo plato'}</h2><Notice msg={msg}/><form className="form" onSubmit={submit}><div className="form-grid"><label>Nombre<input name="name" required defaultValue={editing?.name||''}/></label><label>Slug<input name="slug" defaultValue={editing?.slug||''} placeholder="automático si se deja vacío"/></label><label>Categoría<select name="category" defaultValue={editing?.category||cats[0]}>{cats.map(c=><option key={c}>{c}</option>)}</select></label><label>Precio<input name="price" defaultValue={editing?.price||''} placeholder="18,50"/></label></div><label>Descripción corta<input name="short" defaultValue={editing?.short||''}/></label><label>Descripción completa<textarea name="long" defaultValue={editing?.long||''}/></label><label>Ingredientes separados por comas<input name="ingredients" defaultValue={editing?.ingredients?.join(', ')||''}/></label><label>Etiquetas separadas por comas<input name="tags" defaultValue={editing?.tags?.join(', ')||''}/></label><div className="allergen-grid">{allergens.map(a=><label key={a.key}><input type="checkbox" name="allergens" value={a.key} defaultChecked={editing?.allergens?.includes(a.key)}/> {a.label}</label>)}</div><label>Imagen principal<input type="file" accept="image/*" onChange={onFile}/></label>{(url||editing?.images?.[0])&&<img src={url||editing?.images?.[0]} alt="Vista previa" style={{maxWidth:220,borderRadius:12}}/>}<Notice msg={imageMsg}/><div className="form-grid"><label><input type="checkbox" name="visible" defaultChecked={editing?.visible??true}/> Visible en web</label><label><input type="checkbox" name="featured" defaultChecked={editing?.featured??false}/> Destacado</label></div><button className="btn btn-primary" disabled={saving}>{saving?'Guardando...':'Guardar plato'}</button>{editing&&<button type="button" className="btn btn-outline" onClick={()=>{setEditing(null);setUrl('')}}>Cancelar edición</button>}</form></div>
    <div className="admin-card"><h2 className="serif">Platos actuales</h2><div className="admin-toolbar"><input placeholder="Buscar por nombre" value={query} onChange={e=>setQuery(e.target.value)}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="az">A-Z</option><option value="za">Z-A</option><option value="new">Más recientes</option><option value="old">Más antiguos</option><option value="price">Precio</option></select></div><div className="table-scroll"><table className="table"><thead><tr><th>Plato</th><th>Categoría</th><th>Precio</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{shown.map(i=><tr key={i.id||i.slug}><td><strong>{i.name}</strong><br/><span className="small">/{i.slug}</span></td><td>{i.category}</td><td>{i.price}</td><td>{i.visible?'Visible':'Oculto'}</td><td><button className="btn btn-outline" type="button" onClick={()=>{setEditing(i);setUrl(i.images?.[0]||'');window.scrollTo({top:0,behavior:'smooth'})}}>Editar</button><button className="btn btn-outline" type="button" onClick={()=>toggle(i)}>{i.visible?'Ocultar':'Mostrar'}</button></td></tr>)}</tbody></table></div>{!shown.length&&<div className="empty">No hay platos con esos criterios.</div>}</div>
  </div>;
}

export function DailyMenuAdmin(){
  const[msg,setMsg]=useState<Msg>(null);const[saving,setSaving]=useState(false); const todayLabel=new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);setSaving(true);const r=await saveDailyMenu({title:String(f.get('title')||'Menú del día'),description:String(f.get('description')||''),price:String(f.get('price')||''),visible:Boolean(f.get('visible'))});setSaving(false);setMsg({type:r.ok?'success':'error',text:r.message})}
  return <div className="admin-card"><h2 className="serif">Menú del día</h2><p className="lead">Valor: mostrar el menú de hoy solo cuando existe. La fecha pública se calcula automáticamente: {todayLabel}.</p><Notice msg={msg}/><form className="form" onSubmit={submit}><label>Título<input name="title" defaultValue="Menú del día"/></label><label>Contenido<textarea name="description" rows={12} defaultValue={'Primeros\nEnsalada marinera\nSopa de pescado\n\nSegundos\nArroz marinero\nMerluza a la plancha\n\nPostres\nFlan casero\nFruta del día\n\nIncluye\nPan y bebida'} /></label><label>Precio<input name="price" defaultValue="15,90"/></label><label><input type="checkbox" name="visible" defaultChecked/> Mostrar menú del día en la web</label><button className="btn btn-primary" disabled={saving}>{saving?'Guardando...':'Guardar menú'}</button></form></div>;
}
