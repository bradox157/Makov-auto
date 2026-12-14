import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Box,
  CarFront,
  Check,
  ChevronRight,
  Clock3,
  Gauge,
  Mail,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  Wrench,
  X,
} from 'lucide-react';
import type { User as AuthUser } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type Product = {
  id: string;
  name: string;
  category: string;
  vehicle: string;
  price: number;
  image: string;
  badge: string;
  description: string;
  stock: 'in_stock' | 'import';
  make: string;
};

type CartItem = {
  product: Product;
  quantity: number;
};

type FormState = {
  name: string;
  phone: string;
  email: string;
  area: string;
  vehicle: string;
  parts: string;
};

const logoPath = '/WhatsApp_Image_2026-12-09_at_22.26.59.jpeg';

const products: Product[] = [
  {
    id: 'brake-pads',
    stock: 'in_stock',
    make: 'BMW',
    name: 'Ceramic Brake Pad Set',
    category: 'Braking',
    vehicle: 'BMW 3 Series · F30',
    price: 12800,
    image: 'https://images.pexels.com/photos/6870319/pexels-photo-6870319.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Best seller',
    description: 'Low-dust, high-friction pads for confident everyday stops.',
  },
  {
    id: 'oil-filter',
    stock: 'in_stock',
    make: 'Mercedes-Benz',
    name: 'Premium Oil Filter',
    category: 'Service parts',
    vehicle: 'Mercedes C-Class · W205',
    price: 4200,
    image: 'https://images.pexels.com/photos/515674/pexels-photo-515674.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Workshop pick',
    description: 'Clean oil flow and reliable filtration for your next service.',
  },
  {
    id: 'control-arm',
    stock: 'import',
    make: 'Audi',
    name: 'Front Control Arm',
    category: 'Suspension',
    vehicle: 'Audi Q5 · 8R',
    price: 18900,
    image: 'https://images.pexels.com/photos/8986036/pexels-photo-8986036.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'New arrival',
    description: 'Restores tight steering feel and composed road handling.',
  },
  {
    id: 'spark-plugs',
    stock: 'in_stock',
    make: 'Volkswagen',
    name: 'Platinum Spark Plugs',
    category: 'Engine',
    vehicle: 'VW Golf GTI · Mk7',
    price: 6900,
    image: 'https://images.pexels.com/photos/26871058/pexels-photo-26871058.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Fast moving',
    description: 'Consistent ignition and smooth performance from cold start.',
  },
  {
    id: 'air-suspension',
    stock: 'import',
    make: 'Mercedes-Benz',
    name: 'Rear Air Suspension Bag',
    category: 'Suspension',
    vehicle: 'Mercedes E-Class · W213',
    price: 26400,
    image: 'https://images.pexels.com/photos/8310758/pexels-photo-8310758.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Special order',
    description: 'A durable replacement built for a level, comfortable ride.',
  },
  {
    id: 'engine-mount',
    stock: 'import',
    make: 'BMW',
    name: 'Hydraulic Engine Mount',
    category: 'Engine',
    vehicle: 'BMW X5 · F15',
    price: 15300,
    image: 'https://images.pexels.com/photos/12658309/pexels-photo-12658309.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'OEM match',
    description: 'Reduce cabin vibration and bring back the factory feel.',
  },
];

const baseMakes = ['BMW', 'Mercedes-Benz', 'Audi', 'Volkswagen'];

const initialForm: FormState = {
  name: '',
  phone: '',
  email: '',
  area: '',
  vehicle: '',
  parts: '',
};

const loadCart = (): CartItem[] => {
  try {
    const saved = JSON.parse(localStorage.getItem('makov_cart') || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const loadDetails = (): Partial<FormState> => {
  try {
    return JSON.parse(localStorage.getItem('makov_details') || '{}');
  } catch {
    return {};
  }
};

const statusLabel = (status: string) =>
  ({ new_order: 'Received', new_quote: 'Quote requested', contacted: 'We’ve contacted you', completed: 'Completed', cancelled: 'Cancelled' }[status] || status);

function formatKES(value: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value);
}

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authForm, setAuthForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [authMsg, setAuthMsg] = useState('');
  const [profile, setProfile] = useState({ name: '', phone: '', area: '' });
  const [history, setHistory] = useState<{ id: string; created_at: string; parts_description: string; status: string }[]>([]);
  const [catalog, setCatalog] = useState<Product[]>(products);
  const [activeMake, setActiveMake] = useState('All makes');
  const [activeCategory, setActiveCategory] = useState('All parts');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [formMode, setFormMode] = useState<'checkout' | 'quote'>('quote');
  const [form, setForm] = useState<FormState>(() => ({ ...initialForm, ...loadDetails() }));
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  useEffect(() => {
    try { localStorage.setItem('makov_cart', JSON.stringify(cart)); } catch { /* storage unavailable */ }
  }, [cart]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) { setHistory([]); return; }
    const meta = user.user_metadata || {};
    setProfile({ name: meta.name || '', phone: meta.phone || '', area: meta.area || '' });
    setForm((current) => ({ ...current, name: current.name || meta.name || '', phone: current.phone || meta.phone || '', area: current.area || meta.area || '' }));
  }, [user]);

  useEffect(() => {
    if (!authOpen || !user) return;
    supabase.from('order_requests').select('id, created_at, parts_description, status').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => setHistory(data || []));
  }, [authOpen, user]);

  useEffect(() => {
    supabase.from('products').select('*').eq('active', true).order('created_at').then(({ data, error }) => {
      if (error || !data || data.length === 0) return;
      const mapped: Product[] = data.map((row) => ({
        id: row.id, name: row.name, category: row.category, make: row.make || 'Other', vehicle: row.vehicle || '',
        price: Number(row.price), image: row.image || logoPath, badge: row.badge || '', description: row.description || '',
        stock: row.stock === 'import' ? 'import' : 'in_stock',
      }));
      setCatalog(mapped);
      setCart((current) => current.flatMap((item) => {
        const fresh = mapped.find((product) => product.id === item.product.id);
        return fresh && fresh.stock === 'in_stock' ? [{ ...item, product: fresh }] : [];
      }));
    });
  }, []);

  const categories = useMemo(() => ['All parts', ...Array.from(new Set(catalog.map((product) => product.category)))], [catalog]);
  const makes = useMemo(() => ['All makes', ...Array.from(new Set([...baseMakes, ...catalog.map((product) => product.make)]))], [catalog]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    return catalog.filter((product) => {
      const matchesMake = activeMake === 'All makes' || product.make === activeMake;
      const matchesCategory = activeCategory === 'All parts' || product.category === activeCategory;
      const matchesSearch = !normalizedSearch || [product.name, product.category, product.vehicle, product.make].some((value) =>
        value.toLowerCase().includes(normalizedSearch),
      );
      return matchesMake && matchesCategory && matchesSearch;
    });
  }, [catalog, activeMake, activeCategory, searchTerm]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const scrollTo = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  const addToCart = (product: Product) => {
    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item.product.id === product.id);
      if (existingItem) {
        return currentCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...currentCart, { product, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateQuantity = (productId: string, change: number) => {
    setCart((currentCart) =>
      currentCart.flatMap((item) => {
        if (item.product.id !== productId) return [item];
        const quantity = item.quantity + change;
        return quantity > 0 ? [{ ...item, quantity }] : [];
      }),
    );
  };

  const openQuote = () => {
    setFormMode('quote');
    setCartOpen(false);
    setQuoteOpen(true);
    setSubmitState('idle');
  };

  const openCheckout = () => {
    setFormMode('checkout');
    setCartOpen(false);
    setQuoteOpen(true);
    setSubmitState('idle');
  };

  const requestPart = (product: Product) => {
    setFormMode('quote');
    setForm((currentForm) => ({ ...currentForm, parts: `${product.name} (${product.vehicle})`, vehicle: product.vehicle }));
    setCartOpen(false);
    setQuoteOpen(true);
    setSubmitState('idle');
  };

  const handleFormChange = (field: keyof FormState, value: string) => {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  };

  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthMsg('');
    if (authMode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email: authForm.email, password: authForm.password, options: { data: { name: authForm.name, phone: authForm.phone } } });
      if (error) { setAuthMsg(error.message); return; }
      if (!data.session) { setAuthMsg('Check your email to confirm your account, then sign in.'); return; }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: authForm.email, password: authForm.password });
      if (error) { setAuthMsg(error.message); return; }
    }
    setAuthOpen(false);
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { error } = await supabase.auth.updateUser({ data: profile });
    setAuthMsg(error ? error.message : 'Saved.');
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitState('sending');

    const requestedItems = cart.map(({ product, quantity }) => ({
      id: product.id,
      name: product.name,
      vehicle: product.vehicle,
      quantity,
      unit_price: product.price,
    }));

    const isCheckout = formMode === 'checkout';

    const { error } = await supabase.from('order_requests').insert({
      customer_name: form.name,
      phone: form.phone,
      email: null,
      delivery_area: isCheckout ? form.area : form.area || '',
      vehicle: isCheckout ? null : form.vehicle || null,
      parts_description: isCheckout
        ? requestedItems.map((item) => `${item.quantity}x ${item.name}`).join(', ')
        : form.parts,
      items: isCheckout ? requestedItems : [],
      estimated_total: isCheckout ? cartTotal || null : null,
      status: isCheckout ? 'new_order' : 'new_quote',
    });

    if (error) {
      setSubmitState('error');
      return;
    }

    try { localStorage.setItem('makov_details', JSON.stringify({ name: form.name, phone: form.phone, area: form.area || form.area, vehicle: form.vehicle })); } catch { /* storage unavailable */ }
    if (user && isCheckout) supabase.auth.updateUser({ data: { name: form.name, phone: form.phone, area: form.area } });
    setSubmitState('success');
    if (isCheckout) setCart([]);
  };

  return (
    <div className="app-shell">
      <div className="announcement-bar">
        <div className="announcement-inner">
          <span className="announcement-dot" />
          <span>Kenya’s specialist desk for German vehicle parts</span>
          <span className="announcement-divider" />
          <span>Ships from China · Delivered nationwide</span>
          <ArrowRight size={14} />
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <button className="brand" onClick={() => scrollTo('top')} aria-label="Go to homepage">
            <span className="brand-mark"><img src={logoPath} alt="Makov Auto Euro Parts" /></span>
            <span className="brand-copy">
              <strong>MAKOV AUTO</strong>
              <small>EURO PARTS</small>
            </span>
          </button>

          <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`}>
            <button onClick={() => scrollTo('catalog')}>Shop parts</button>
            <button onClick={() => scrollTo('how-it-works')}>How it works</button>
            <button onClick={() => scrollTo('why-makov')}>Why Makov</button>
            <button onClick={() => scrollTo('contact')}>Contact</button>
          </nav>

          <div className="header-actions">
            <button className="header-link" onClick={() => scrollTo('contact')}>
              <Phone size={16} /> <span>+254 726 900 402</span>
            </button>
            <button className="cart-button" onClick={() => { setAuthMsg(''); setAuthOpen(true); }} aria-label={user ? 'Your account' : 'Sign in'}><User size={20} /></button>
            <button className="cart-button" onClick={() => setCartOpen(true)} aria-label="Open shopping list">
              <ShoppingBag size={19} />
              <span>My list</span>
              {cartCount > 0 && <b>{cartCount}</b>}
            </button>
            <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle menu">
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-grid page-width">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-line" /> THE GERMAN PARTS DESK <Sparkles size={15} /></div>
              <h1>The right part,<br /><em>without the runaround.</em></h1>
              <p className="hero-lede">Order trusted parts for BMW, Mercedes-Benz, Audi and Volkswagen. We source from China, verify the fit, and bring it to your doorstep in Kenya.</p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => scrollTo('catalog')}>Find your part <ArrowRight size={18} /></button>
                <button className="text-button" onClick={() => scrollTo('how-it-works')}>See how it works <ChevronRight size={17} /></button>
              </div>
              <div className="hero-trust">
                <div className="avatar-stack"><span>JM</span><span>BK</span><span>AN</span><span>+</span></div>
                <div><strong>Chosen by 2,000+ drivers</strong><small>Across Nairobi & nationwide</small></div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-image-wrap">
                <img src="https://images.pexels.com/photos/515674/pexels-photo-515674.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Detailed BMW engine components" />
                <div className="image-shade" />
                <div className="visual-caption"><span>01</span><div><strong>Performance, sourced.</strong><small>Parts for the cars you love to drive.</small></div></div>
              </div>
              <div className="floating-note note-top"><span className="note-icon blue"><BadgeCheck size={18} /></span><div><strong>Fitment checked</strong><small>Before we ship</small></div></div>
              <div className="floating-note note-bottom"><span className="note-icon red"><Truck size={18} /></span><div><strong>2–4 weeks</strong><small>Door-to-door delivery</small></div></div>
              <div className="hero-circle circle-one" /><div className="hero-circle circle-two" />
            </div>
          </div>
          <div className="hero-ribbon"><div className="page-width ribbon-inner"><span><ShieldCheck size={17} /> Genuine-grade selection</span><span><Wrench size={17} /> Parts help from real people</span><span><Truck size={17} /> Delivery across Kenya</span><span><Clock3 size={17} /> Quotes within 24 hours</span></div></div>
        </section>

        <section className="section intro-section page-width" id="why-makov">
          <div className="section-heading split-heading">
            <div><span className="section-kicker">BUILT FOR THE OBSESSED</span><h2>European engineering.<br /><span>Local confidence.</span></h2></div>
            <p>Finding the right German part in Kenya shouldn’t mean endless calls, uncertain prices, or a guess on fitment. Makov keeps the whole process clear, from your first search to final delivery.</p>
          </div>
          <div className="benefit-grid">
            <article className="benefit-card featured-benefit"><div className="benefit-number">01</div><div className="benefit-icon"><CarFront size={23} /></div><h3>Tell us your car</h3><p>Share your model, year, or VIN. Our parts desk narrows down the exact fit.</p><button onClick={openQuote}>Start with a request <ArrowRight size={16} /></button></article>
            <article className="benefit-card"><div className="benefit-number">02</div><div className="benefit-icon"><Box size={23} /></div><h3>We source it</h3><p>Our China supply network gives you access to quality European parts without the markup.</p></article>
            <article className="benefit-card"><div className="benefit-number">03</div><div className="benefit-icon"><Gauge size={23} /></div><h3>You drive on</h3><p>We check, pack, and ship your order with updates all the way to Kenya.</p></article>
          </div>
        </section>

        <section className="catalog-section" id="catalog">
          <div className="page-width">
            <div className="section-heading catalog-heading"><div><span className="section-kicker">THE PARTS EDIT</span><h2>Ready for your <span>next drive.</span></h2></div><p>A considered selection of fast-moving parts for the German marques we know best.</p></div>
            <div className="catalog-toolbar">
              <div className="category-tabs">{makes.map((make) => <button key={make} className={activeMake === make ? 'active' : ''} onClick={() => setActiveMake(make)}>{make}</button>)}</div>
              <div className="category-tabs">{categories.map((category) => <button key={category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
              <label className="search-box"><Search size={17} /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search by part or model" /><kbd>⌘ K</kbd></label>
            </div>
            <div className="product-grid">
              {filteredProducts.map((product) => <article className="product-card" key={product.id}>
                <div className="product-image"><img src={product.image} alt={product.name} /><span>{product.badge}</span>{product.stock === 'in_stock' && <button aria-label={`Add ${product.name} to cart`} onClick={() => addToCart(product)}><Plus size={20} /></button>}</div>
                <div className="product-info"><small>{product.category} <span>·</span> {product.vehicle}</small><span className={`stock-tag ${product.stock}`}>{product.stock === 'in_stock' ? 'In stock' : 'Import on request'}</span><h3>{product.name}</h3><p>{product.description}</p><div className="product-footer"><strong>{formatKES(product.price)}</strong>{product.stock === 'in_stock' ? <button onClick={() => addToCart(product)}>Add to cart <ArrowRight size={15} /></button> : <button onClick={() => requestPart(product)}>Request quote <ArrowRight size={15} /></button>}</div></div>
              </article>)}
            </div>
            {filteredProducts.length === 0 && <div className="empty-results"><Search size={23} /><h3>No parts found yet</h3><p>Try a different model, category, or send us a request for a specific part.</p><button className="secondary-button" onClick={openQuote}>Ask the parts desk <ArrowRight size={16} /></button></div>}
            <div className="catalog-footnote"><span><Check size={16} /> Prices are estimates before delivery</span><button onClick={openQuote}>Can’t see your part? Send a request <ArrowRight size={16} /></button></div>
          </div>
        </section>

        <section className="process-section page-width" id="how-it-works">
          <div className="process-image"><img src="https://images.pexels.com/photos/8986148/pexels-photo-8986148.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Mechanic inspecting a car in a workshop" /><div className="process-image-label"><Wrench size={16} /><span>THE MAKOV METHOD</span></div></div>
          <div className="process-copy"><span className="section-kicker">SIMPLE BY DESIGN</span><h2>From “I need a part” to <span>“I’m back on the road.”</span></h2><div className="process-list"><div className="process-step"><b>01</b><div><h3>Send your details</h3><p>Tell us what you drive and what you need. Photos and VINs are welcome.</p></div></div><div className="process-step"><b>02</b><div><h3>Get a clear quote</h3><p>We confirm fitment, price, delivery, and timing before you commit.</p></div></div><div className="process-step"><b>03</b><div><h3>We handle the journey</h3><p>Your part travels from our trusted suppliers in China to your chosen Kenyan address.</p></div></div></div><button className="primary-button" onClick={openQuote}>Request a part <ArrowRight size={18} /></button></div>
        </section>

        <section className="testimonial-section">
          <div className="page-width testimonial-inner"><div className="quote-mark">“</div><div><p className="testimonial">Makov found the exact control arm for my Audi when three local shops couldn’t. The updates made the wait easy, and it arrived exactly as promised.</p><div className="testimonial-person"><span className="person-avatar">DK</span><div><strong>David K.</strong><small>Westlands, Nairobi · Audi Q5 owner</small></div></div></div><div className="testimonial-count"> <strong>01</strong><span>/ 03</span></div></div>
        </section>

        <section className="contact-section page-width" id="contact"><div className="contact-card"><div><span className="section-kicker">HAVE A SPECIFIC PART IN MIND?</span><h2>Let’s find the<br /><span>right match.</span></h2><p>Send your details and our parts desk will get back to you with fitment and a clear landed estimate.</p></div><button className="light-button" onClick={openQuote}>Talk to the parts desk <ArrowRight size={18} /></button><div className="contact-detail"><span><Phone size={16} /> +254 726 900 402</span><span><Mail size={16} /> hello@makovauto.co.ke</span></div></div></section>
      </main>

      <footer className="site-footer"><div className="page-width footer-top"><div className="footer-brand"><div className="brand"><span className="brand-mark"><img src={logoPath} alt="Makov Auto Euro Parts" /></span><span className="brand-copy"><strong>MAKOV AUTO</strong><small>EURO PARTS</small></span></div><p>German parts. Sourced with care.<br />Delivered across Kenya.</p></div><div className="footer-links"><div><strong>Explore</strong><button onClick={() => scrollTo('catalog')}>Shop parts</button><button onClick={() => scrollTo('how-it-works')}>How it works</button></div><div><strong>Support</strong><button onClick={openQuote}>Request a part</button><button onClick={() => scrollTo('contact')}>Contact us</button></div><div><strong>Based in</strong><span><MapPin size={14} /> Nairobi, Kenya</span><span>Shipping nationwide</span></div></div></div><div className="page-width footer-bottom"><span>© 2026 Makov Auto Euro Parts</span><span>BMW · Mercedes-Benz · Audi · Volkswagen</span></div></footer>

      {cartOpen && <div className="overlay" onClick={() => setCartOpen(false)}><aside className="side-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-header"><div><span className="section-kicker">YOUR CART</span><h2>Cart <span>({cartCount})</span></h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label="Close parts list"><X size={20} /></button></div>{cart.length === 0 ? <div className="drawer-empty"><div className="empty-icon"><ShoppingBag size={24} /></div><h3>Your cart is empty</h3><p>Add in-stock parts to check out. For anything else, request a quote.</p><button className="primary-button" onClick={() => { setCartOpen(false); scrollTo('catalog'); }}>Browse parts <ArrowRight size={17} /></button></div> : <><div className="drawer-items">{cart.map(({ product, quantity }) => <div className="drawer-item" key={product.id}><img src={product.image} alt="" /><div className="drawer-item-copy"><small>{product.category}</small><h3>{product.name}</h3><strong>{formatKES(product.price * quantity)}</strong><div className="quantity-control"><button onClick={() => updateQuantity(product.id, -1)} aria-label="Decrease quantity"><Minus size={13} /></button><span>{quantity}</span><button onClick={() => updateQuantity(product.id, 1)} aria-label="Increase quantity"><Plus size={13} /></button></div></div></div>)}</div><div className="drawer-summary"><div><span>Total</span><strong>{formatKES(cartTotal)}</strong></div><p>We’ll call to confirm delivery and payment (cash on delivery or M-Pesa).</p><button className="primary-button full-button" onClick={openCheckout}>Checkout <ArrowRight size={18} /></button></div></>}</aside></div>}

      {quoteOpen && <div className="modal-backdrop" onClick={() => submitState !== 'sending' && setQuoteOpen(false)}><div className="quote-modal" onClick={(event) => event.stopPropagation()}><button className="close-button modal-close" onClick={() => setQuoteOpen(false)} aria-label="Close request form"><X size={20} /></button>{submitState === 'success' ? <div className="success-state"><div className="success-icon"><Check size={30} /></div>{formMode === 'checkout' ? <><span className="section-kicker">ORDER RECEIVED</span><h2>Thank you.</h2><p>Your order is with the Makov desk. We’ll call you shortly to confirm delivery and payment.</p></> : <><span className="section-kicker">REQUEST RECEIVED</span><h2>We’re on it.</h2><p>Your parts request is safely with the Makov desk. We’ll call or message you within 24 hours with a fitment check and clear quote.</p></>}<button className="primary-button" onClick={() => { setQuoteOpen(false); setForm({ ...initialForm, ...loadDetails() }); setSubmitState('idle'); }}>Back to the shop <ArrowRight size={17} /></button></div> : <><div className="modal-heading">{formMode === 'checkout' ? <><span className="section-kicker">CHECKOUT</span><h2>Almost<br /><span>there.</span></h2><p>Three quick details and your order is in.</p></> : <><span className="section-kicker">PARTS DESK</span><h2>Tell us what<br /><span>you’re driving.</span></h2><p>We’ll check the fit and come back with a quote to bring it to Kenya.</p></>}</div><form onSubmit={submitOrder} className="quote-form">{formMode === 'checkout' && !user && <div className="auth-nudge">Have an account? <button type="button" onClick={() => { setAuthMode('signin'); setAuthMsg(''); setAuthOpen(true); }}>Sign in</button> to autofill your details and track orders.</div>}<label>Your name<input required value={form.name} onChange={(event) => handleFormChange('name', event.target.value)} placeholder="e.g. Alex Mwangi" /></label><label>Phone number<input required type="tel" value={form.phone} onChange={(event) => handleFormChange('phone', event.target.value)} placeholder="+254 7XX XXX XXX" /></label>{formMode === 'checkout' ? <label>Delivery area<input required value={form.area} onChange={(event) => handleFormChange('area', event.target.value)} placeholder="e.g. Kilimani, Nairobi" /></label> : <><label>What part do you need?<textarea required value={form.parts} onChange={(event) => handleFormChange('parts', event.target.value)} placeholder="Tell us the part, symptoms, or any details you have..." rows={3} /></label><label>Car / model <span>(optional)</span><input value={form.vehicle} onChange={(event) => handleFormChange('vehicle', event.target.value)} placeholder="e.g. BMW F30 320i" /></label></>}{formMode === 'checkout' && cart.length > 0 && <div className="form-list-note"><ShoppingBag size={16} /><span>{cartCount} {cartCount === 1 ? 'item' : 'items'} · {formatKES(cartTotal)}</span></div>}{submitState === 'error' && <p className="form-error">We couldn’t send that just now. Please try again or call us.</p>}<button className="primary-button full-button" type="submit" disabled={submitState === 'sending'}>{submitState === 'sending' ? (formMode === 'checkout' ? 'Placing order...' : 'Sending request...') : formMode === 'checkout' ? 'Place order' : 'Send my request'} <ArrowRight size={18} /></button><small className="form-footnote">By sending, you agree that Makov may contact you about this request.</small></form></>}</div></div>}

      {authOpen && <div className="modal-backdrop" onClick={() => setAuthOpen(false)}><div className="quote-modal" onClick={(event) => event.stopPropagation()}><button className="close-button modal-close" onClick={() => setAuthOpen(false)} aria-label="Close"><X size={20} /></button>{user ? <><div className="modal-heading"><span className="section-kicker">YOUR ACCOUNT</span><h2>Hello{profile.name ? `, ${profile.name.split(' ')[0]}` : ''}.</h2><p>{user.email}</p></div><form className="quote-form" onSubmit={saveProfile}><label>Your name<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label><label>Phone number<input type="tel" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} /></label><label>Delivery area<input value={profile.area} onChange={(event) => setProfile({ ...profile, area: event.target.value })} /></label>{authMsg && <p className="form-footnote">{authMsg}</p>}<button className="primary-button full-button" type="submit">Save details</button></form><div className="order-hist"><strong>Your orders</strong>{history.length === 0 ? <p>No orders yet.</p> : history.map((order) => <div key={order.id}><span>{new Date(order.created_at).toLocaleDateString('en-KE')}</span><span>{order.parts_description}</span><b>{statusLabel(order.status)}</b></div>)}</div><button className="secondary-button full-button" onClick={() => supabase.auth.signOut()}>Sign out</button></> : <><div className="modal-heading"><span className="section-kicker">{authMode === 'signin' ? 'WELCOME BACK' : 'NEW HERE'}</span><h2>{authMode === 'signin' ? 'Sign in.' : 'Create your account.'}</h2><p>Save your cart and details, and track your orders.</p></div><form className="quote-form" onSubmit={submitAuth}>{authMode === 'signup' && <><label>Your name<input required value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} /></label><label>Phone number<input required type="tel" value={authForm.phone} onChange={(event) => setAuthForm({ ...authForm, phone: event.target.value })} placeholder="+254 7XX XXX XXX" /></label></>}<label>Email<input required type="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} /></label><label>Password<input required type="password" minLength={6} value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} /></label>{authMsg && <p className="form-error">{authMsg}</p>}<button className="primary-button full-button" type="submit">{authMode === 'signin' ? 'Sign in' : 'Create account'}</button><button type="button" className="auth-switch" onClick={() => { setAuthMode(authMode === 'signin' ? 'signup' : 'signin'); setAuthMsg(''); }}>{authMode === 'signin' ? 'New here? Create an account' : 'Have an account? Sign in'}</button></form></>}</div></div>}
    </div>
  );
}

export default App;
