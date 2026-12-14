import { FormEvent, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type P = { id?: string; created_at?: string; name: string; make: string; category: string; vehicle: string; price: number; image: string; badge: string; description: string; stock: 'in_stock' | 'import'; active: boolean };
type O = { id: string; created_at: string; customer_name: string; phone: string; delivery_area: string; vehicle: string | null; parts_description: string; items: unknown[]; estimated_total: number | null; status: string };

const MAKES = ['BMW', 'Mercedes-Benz', 'Audi', 'Volkswagen', 'Other'];
const CATS = ['Braking', 'Engine', 'Suspension', 'Service parts', 'Electrical', 'Cooling', 'Transmission', 'Body & lighting'];
const STATUSES = ['new_order', 'new_quote', 'contacted', 'completed', 'cancelled'];
const blank: P = { name: '', make: 'BMW', category: 'Braking', vehicle: '', price: 0, image: '', badge: '', description: '', stock: 'in_stock', active: true };
const kes = (n: number) => 'KSh ' + Number(n).toLocaleString('en-KE');
const wa = (p: string) => { const d = p.replace(/\D/g, ''); return 'https://wa.me/' + (d.startsWith('0') ? '254' + d.slice(1) : d); };

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<'orders' | 'products'>('orders');
  const [products, setProducts] = useState<P[]>([]);
  const [orders, setOrders] = useState<O[]>([]);
  const [edit, setEdit] = useState<P | null>(null);
  const [msg, setMsg] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [login, setLogin] = useState({ email: '', password: '' });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const load = async () => {
    const [p, o] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('order_requests').select('*').order('created_at', { ascending: false }),
    ]);
    if (p.error || o.error) { setMsg('Could not load data: ' + (p.error?.message || o.error?.message)); return; }
    setProducts(p.data as P[]);
    setOrders(o.data as O[]);
  };

  useEffect(() => {
    if (!session) { setIsAdmin(null); return; }
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (error) { setMsg('Admin setup not finished: ' + error.message); setIsAdmin(false); return; }
      setIsAdmin(!!data);
      if (data) load();
    });
  }, [session]);

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword(login);
    setMsg(error ? error.message : '');
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const { id, created_at, ...row } = edit;
    const r = id ? await supabase.from('products').update(row).eq('id', id) : await supabase.from('products').insert(row);
    if (r.error) { setMsg(r.error.message); return; }
    setEdit(null); setMsg(''); load();
  };

  const patch = async (id: string, v: Partial<P>) => {
    const { error } = await supabase.from('products').update(v).eq('id', id);
    if (error) setMsg(error.message);
    load();
  };

  const remove = async (p: P) => {
    if (!p.id || !window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('products').delete().eq('id', p.id);
    if (error) setMsg(error.message);
    load();
  };

  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('order_requests').update({ status }).eq('id', id);
    if (error) setMsg(error.message);
    load();
  };

  const set = <K extends keyof P>(k: K, v: P[K]) => setEdit((cur) => (cur ? { ...cur, [k]: v } : cur));

  if (!ready) return null;

  if (!session) return (
    <div className="adm"><form className="adm-card adm-login" onSubmit={signIn}>
      <h1>Makov Admin</h1>
      <input type="email" required placeholder="Email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} />
      <input type="password" required placeholder="Password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
      {msg && <p className="adm-err">{msg}</p>}
      <button className="adm-btn">Sign in</button>
    </form></div>
  );

  if (isAdmin !== true) return (
    <div className="adm"><div className="adm-card adm-login">
      <h1>{isAdmin === null ? 'Checking access…' : 'No access'}</h1>
      {isAdmin === false && <p>{msg || 'This account is not an admin.'}</p>}
      <button className="adm-btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
    </div></div>
  );

  const shown = orders.filter((o) => typeFilter === 'all' || (typeFilter === 'orders') === (o.items.length > 0));
  const fresh = orders.filter((o) => o.status.startsWith('new')).length;

  return (
    <div className="adm">
      <header className="adm-bar">
        <strong>Makov Admin</strong>
        <nav>
          <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}>Orders ({fresh} new)</button>
          <button className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>Products ({products.length})</button>
        </nav>
        <span><a href="/">View site</a><button onClick={() => supabase.auth.signOut()}>Sign out</button></span>
      </header>
      {msg && <p className="adm-err">{msg}</p>}

      {tab === 'orders' && <>
        <div className="adm-filter">{['all', 'orders', 'quotes'].map((f) => <button key={f} className={typeFilter === f ? 'on' : ''} onClick={() => setTypeFilter(f)}>{f}</button>)}</div>
        {shown.length === 0 && <p className="adm-muted">Nothing here yet.</p>}
        {shown.map((o) => (
          <div className="adm-card" key={o.id}>
            <div className="adm-row"><b>{o.customer_name} <small>{o.items.length > 0 ? 'ORDER' : 'QUOTE'}</small></b><span className="adm-muted">{new Date(o.created_at).toLocaleString('en-KE')}</span>
              <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <p>{o.parts_description}{o.vehicle ? ` · ${o.vehicle}` : ''}</p>
            <p className="adm-muted">{o.delivery_area && `${o.delivery_area} · `}{o.estimated_total ? kes(o.estimated_total) + ' · ' : ''}<a href={`tel:${o.phone}`}>{o.phone}</a> · <a href={wa(o.phone)} target="_blank" rel="noreferrer">WhatsApp</a></p>
          </div>
        ))}
      </>}

      {tab === 'products' && <>
        {!edit && <button className="adm-btn" onClick={() => setEdit({ ...blank })}>+ Add part</button>}
        {edit && (
          <form className="adm-card adm-grid" onSubmit={save}>
            <label>Name<input required value={edit.name} onChange={(e) => set('name', e.target.value)} /></label>
            <label>Make<select value={edit.make} onChange={(e) => set('make', e.target.value)}>{MAKES.map((m) => <option key={m}>{m}</option>)}</select></label>
            <label>Category<input required list="adm-cats" value={edit.category} onChange={(e) => set('category', e.target.value)} /><datalist id="adm-cats">{CATS.map((c) => <option key={c} value={c} />)}</datalist></label>
            <label>Model / fitment<input value={edit.vehicle} placeholder="e.g. BMW 3 Series · F30" onChange={(e) => set('vehicle', e.target.value)} /></label>
            <label>Price (KSh)<input type="number" min={0} required value={edit.price} onChange={(e) => set('price', Number(e.target.value))} /></label>
            <label>Stock<select value={edit.stock} onChange={(e) => set('stock', e.target.value as P['stock'])}><option value="in_stock">In stock (checkout)</option><option value="import">Import (quote)</option></select></label>
            <label>Image URL<input value={edit.image} placeholder="https://..." onChange={(e) => set('image', e.target.value)} /></label>
            <label>Badge<input value={edit.badge} placeholder="e.g. New arrival" onChange={(e) => set('badge', e.target.value)} /></label>
            <label className="adm-wide">Description<textarea rows={3} value={edit.description} onChange={(e) => set('description', e.target.value)} /></label>
            <label className="adm-check"><input type="checkbox" checked={edit.active} onChange={(e) => set('active', e.target.checked)} /> Visible on the shop</label>
            <div className="adm-wide adm-row"><button className="adm-btn">Save</button><button type="button" onClick={() => setEdit(null)}>Cancel</button></div>
          </form>
        )}
        {products.map((p) => (
          <div className={`adm-card adm-prod${p.active ? '' : ' off'}`} key={p.id}>
            {p.image && <img src={p.image} alt="" />}
            <div className="adm-grow"><b>{p.name}</b><p className="adm-muted">{p.make} · {p.category} · {kes(p.price)}</p></div>
            <select value={p.stock} onChange={(e) => patch(p.id!, { stock: e.target.value as P['stock'] })}><option value="in_stock">In stock</option><option value="import">Import</option></select>
            <label className="adm-check"><input type="checkbox" checked={p.active} onChange={(e) => patch(p.id!, { active: e.target.checked })} /> Visible</label>
            <button onClick={() => setEdit(p)}>Edit</button><button className="adm-del" onClick={() => remove(p)}>Delete</button>
          </div>
        ))}
        {products.length === 0 && <p className="adm-muted">No parts yet. Add one, or run the SQL setup to load the starter parts.</p>}
      </>}
    </div>
  );
}
