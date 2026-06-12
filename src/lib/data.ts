import { categories as fallbackCategories, categorySlug, dailyMenu as fallbackDailyMenu, gallery as fallbackGallery, menuItems as fallbackMenuItems, reviews as fallbackReviews, site as fallbackSite, weeklySchedule as fallbackSchedule, type MenuItem, type DailyMenu } from '@/data/content';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

function priceLabel(value: unknown) {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? euro.format(n) : '';
}

function normalizeImages(images: any[], fallback?: string[]) {
  const urls = images?.map((i) => i.url).filter(Boolean) ?? [];
  return urls.length ? urls : (fallback?.length ? fallback : ['https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=1400&q=85']);
}

export async function getPublicMenu() {
  if (!isSupabaseConfigured || !supabase) return { categories: fallbackCategories, items: fallbackMenuItems };
  try {
    const [{ data: cats, error: catsError }, { data: items, error: itemsError }] = await Promise.all([
      supabase.from('menu_categories').select('id,name,slug,sort_order,visible').eq('visible', true).order('sort_order', { ascending: true }),
      supabase.from('menu_items').select('id,category_id,name,slug,short_description,description,price,ingredients,allergens,tags,visible,featured,season,created_at,menu_item_images(url,alt,is_primary,sort_order)').eq('visible', true).order('sort_order', { ascending: true }).order('name', { ascending: true })
    ]);
    if (catsError || itemsError || !cats?.length) return { categories: fallbackCategories, items: fallbackMenuItems };
    const catById = new Map(cats.map((c: any) => [c.id, c.name]));
    const mapped: MenuItem[] = (items ?? []).map((i: any) => ({
      slug: i.slug,
      name: i.name,
      category: catById.get(i.category_id) || 'Carta',
      price: priceLabel(i.price),
      short: i.short_description || '',
      long: i.description || i.short_description || '',
      ingredients: i.ingredients || [],
      allergens: i.allergens || [],
      tags: i.tags || [],
      featured: Boolean(i.featured),
      images: normalizeImages((i.menu_item_images || []).sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0)), fallbackMenuItems.find(f => f.slug === i.slug)?.images),
      available: i.season || undefined
    }));
    return { categories: cats.map((c: any) => c.name), items: mapped.length ? mapped : fallbackMenuItems };
  } catch {
    return { categories: fallbackCategories, items: fallbackMenuItems };
  }
}

export async function getPublicDish(slug: string) {
  const fallback = fallbackMenuItems.find(i => i.slug === slug) || null;
  if (!isSupabaseConfigured || !supabase) return fallback;
  try {
    const { data, error } = await supabase.from('menu_items').select('id,category_id,name,slug,short_description,description,price,ingredients,allergens,tags,visible,featured,season,menu_categories(name),menu_item_images(url,alt,is_primary,sort_order)').eq('slug', slug).eq('visible', true).maybeSingle();
    if (error || !data) return fallback;
    return {
      slug: data.slug,
      name: data.name,
      category: (data.menu_categories as any)?.name || fallback?.category || 'Carta',
      price: priceLabel(data.price),
      short: data.short_description || '',
      long: data.description || data.short_description || '',
      ingredients: data.ingredients || [],
      allergens: data.allergens || [],
      tags: data.tags || [],
      featured: Boolean(data.featured),
      images: normalizeImages((data.menu_item_images || []).sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0)), fallback?.images),
      available: data.season || undefined
    } as MenuItem;
  } catch { return fallback; }
}

export async function getPublicDailyMenu(): Promise<(DailyMenu & { visible: boolean }) | null> {
  const fb = { ...fallbackDailyMenu, visible: true };
  if (!isSupabaseConfigured || !supabase) return fb;
  try {
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase.from('daily_menus').select('*').eq('available_date', today).maybeSingle();
    if (error || !data) return fb;
    if (!data.visible) return null;
    const lines = String(data.description || '').split('\n').map(s => s.trim()).filter(Boolean);
    const getBlock = (title: string) => {
      const idx = lines.findIndex(l => l.toLowerCase().startsWith(title.toLowerCase()));
      if (idx < 0) return [];
      const out: string[] = [];
      for (let i = idx + 1; i < lines.length; i++) {
        if (/^(primeros|segundos|postres|incluye)/i.test(lines[i])) break;
        out.push(lines[i]);
      }
      return out;
    };
    return {
      dateLabel: new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()),
      title: data.title,
      price: priceLabel(data.price),
      intro: lines.find(l => !/^(primeros|segundos|postres|incluye)/i.test(l)) || 'Menú preparado según producto de mercado.',
      firsts: getBlock('PRIMEROS').length ? getBlock('PRIMEROS') : fallbackDailyMenu.firsts,
      seconds: getBlock('SEGUNDOS').length ? getBlock('SEGUNDOS') : fallbackDailyMenu.seconds,
      desserts: getBlock('POSTRES').length ? getBlock('POSTRES') : fallbackDailyMenu.desserts,
      includes: getBlock('INCLUYE').length ? getBlock('INCLUYE') : fallbackDailyMenu.includes,
      notes: fallbackDailyMenu.notes,
      visible: Boolean(data.visible)
    };
  } catch { return fb; }
}

export async function getPublicGallery() {
  if (!isSupabaseConfigured || !supabase) return fallbackGallery;
  try {
    const { data, error } = await supabase.from('gallery_images').select('url,alt,category,sort_order,created_at').eq('visible', true).order('sort_order', { ascending: true }).order('created_at', { ascending: false });
    if (error || !data?.length) return fallbackGallery;
    return data.map((g: any) => ({ title: g.alt, cat: g.category || 'Galería', img: g.url }));
  } catch { return fallbackGallery; }
}

export async function getPublicReviews() {
  if (!isSupabaseConfigured || !supabase) return fallbackReviews.map(r => ({ ...r, reply: null }));
  try {
    const { data, error } = await supabase.from('reviews').select('author,rating,text,restaurant_reply,created_at').eq('visible', true).order('created_at', { ascending: false });
    if (error || !data?.length) return fallbackReviews.map(r => ({ ...r, reply: null }));
    return data.map((r: any) => ({ name: r.author, stars: r.rating, text: r.text, reply: r.restaurant_reply, created_at: r.created_at }));
  } catch { return fallbackReviews.map(r => ({ ...r, reply: null })); }
}

export const getCategoryHref = (name: string) => `/carta#${categorySlug(name)}`;
