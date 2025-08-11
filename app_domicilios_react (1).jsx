import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import Lottie from "lottie-react";

// --- Data sample
const SAMPLE_RESTAURANTS = [
  { id: "r1", name: "La Pizzería", category: "Pizzas", rating: 4.7, eta: 30, priceMean: 22000, promo: true },
  { id: "r2", name: "Sushi Express", category: "Sushi", rating: 4.8, eta: 25, priceMean: 32000, promo: false },
  { id: "r3", name: "Burger House", category: "Hamburguesas", rating: 4.4, eta: 20, priceMean: 18000, promo: true },
  { id: "r4", name: "Ensaladas Verde", category: "Ensaladas", rating: 4.6, eta: 18, priceMean: 14000, promo: false },
  { id: "r5", name: "Dulce Postre", category: "Postres", rating: 4.9, eta: 15, priceMean: 9000, promo: true },
  { id: "r6", name: "Taco Fiesta", category: "Mexicana", rating: 4.5, eta: 22, priceMean: 16000, promo: false },
  { id: "r7", name: "Café Central", category: "Cafetería", rating: 4.3, eta: 12, priceMean: 8000, promo: false }
];

// --- Context para estado global (carrito, usuario)
const AppContext = createContext(null);
export function useApp() { return useContext(AppContext); }

function useLocalState(key, initial) {
  const [state, setState] = useState(() => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(state)); } catch {} }, [key, state]);
  return [state, setState];
}

function formatMoney(n) { return '$' + Number(n).toLocaleString('es-CO'); }

// --- Componentes
function Navbar({ active, setActive, toggleMenu }){
  const { cart } = useApp();
  return (
    <header className="w-full bg-white/60 backdrop-blur-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 flex items-center justify-between h-16">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-500 to-red-500 text-white flex items-center justify-center font-bold">D</div>
          <div className="hidden sm:block">
            <div className="font-semibold">Domicilios Pro</div>
            <div className="text-xs text-gray-500">Entrega rápida · Pago seguro</div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-2">
          {['Inicio','Restaurantes','Carrito','Seguimiento','Perfil'].map(tab=> (
            <button key={tab} onClick={()=>setActive(tab)} className={`px-3 py-2 rounded-md text-sm font-medium ${active===tab ? 'bg-pink-50 text-pink-600' : 'text-gray-600 hover:bg-gray-50'}`}>
              {tab}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3">
            <SearchBox />
          </div>

          <button onClick={()=>setActive('Carrito')} className="relative p-2 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 text-white">
            C
n          </button>

          <div className="md:hidden">
            <button onClick={toggleMenu} className="p-2 rounded-md bg-gray-100">
              ☰
            </button>
          </div>
        </div>

      </div>
    </header>
  );
}

function SearchBox(){
  const { query, setQuery, suggestions, setActive } = useApp();
  return (
    <div className="relative w-64">
      <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar restaurantes o platos" className="w-full rounded-full px-3 py-2 border bg-white" />
      {suggestions.length>0 && (
        <div className="absolute left-0 right-0 mt-2 bg-white rounded-lg shadow z-40">
          {suggestions.map(s=> (
            <button key={s.id} className="w-full text-left px-3 py-2 hover:bg-gray-50" onClick={()=>{ setQuery(s.name); setActive('Restaurantes'); }}>{s.name} <span className="text-xs text-gray-400">· {s.category}</span></button>
          ))}
        </div>
      )}
    </div>
  );
}

function Tabs({active}){
  const variants = { enter: { opacity:0, y:10 }, center: { opacity:1, y:0 }, exit: { opacity:0, y:-10 } };
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8">
      <AnimatePresence mode="wait">
        {active==='Inicio' && (
          <motion.div key="inicio" initial="enter" animate="center" exit="exit" variants={variants} transition={{duration:0.35}}>
            <Home />
          </motion.div>
        )}

        {active==='Restaurantes' && (
          <motion.div key="rest" initial="enter" animate="center" exit="exit" variants={variants} transition={{duration:0.35}}>
            <Restaurants />
          </motion.div>
        )}

        {active==='Carrito' && (
          <motion.div key="cart" initial="enter" animate="center" exit="exit" variants={variants} transition={{duration:0.35}}>
            <CartView />
          </motion.div>
        )}

        {active==='Seguimiento' && (
          <motion.div key="track" initial="enter" animate="center" exit="exit" variants={variants} transition={{duration:0.35}}>
            <TrackView />
          </motion.div>
        )}

        {active==='Perfil' && (
          <motion.div key="profile" initial="enter" animate="center" exit="exit" variants={variants} transition={{duration:0.35}}>
            <ProfileView />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Home(){
  const { restaurants, setActive, addToCart } = useApp();
  useEffect(()=>{ gsap.from('.promo-card',{opacity:0, y:12, stagger:0.08, duration:0.6}); },[]);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <section className="bg-white rounded-2xl p-6 shadow">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-extrabold">Ofertas y restaurantes destacados</h2>
              <p className="text-sm text-gray-500">Elige entre tus favoritos, promociones exclusivas y entrega rápida</p>
            </div>
            <div>
              <button onClick={()=>setActive('Restaurantes')} className="px-4 py-2 rounded-full bg-pink-600 text-white">Ver todos</button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {restaurants.slice(0,6).map(r=> (
              <div key={r.id} className="promo-card bg-gradient-to-br from-white to-indigo-50 p-4 rounded-xl border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">{r.name.slice(0,1)}</div>
                  <div>
                    <div className="font-semibold">{r.name}</div>
                    <div className="text-xs text-gray-500">{r.category} · {r.eta} min</div>
                  </div>
                  <div className="ml-auto font-semibold">{r.rating} ★</div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="flex-1 px-3 py-2 rounded-lg bg-white border" onClick={()=>addToCart({ id:`${r.id}-item`, name:`${r.name} - Plato`, price:r.priceMean })}>Agregar</button>
                  <button className="px-3 py-2 rounded-lg bg-indigo-600 text-white" onClick={()=>alert('Ver menú: '+r.name)}>Ver menú</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 bg-white rounded-2xl p-6 shadow">
          <h3 className="font-semibold mb-3">Categorías</h3>
          <div className="flex gap-3 flex-wrap">
            {Array.from(new Set(restaurants.map(r=>r.category))).map(cat=> (
              <button key={cat} className="px-3 py-2 rounded-full bg-gray-50 border">{cat}</button>
            ))}
          </div>
        </section>
      </div>

      <aside className="bg-white rounded-2xl p-6 shadow">
        <h4 className="font-semibold">Seguimiento rápido</h4>
        <p className="text-sm text-gray-500">Verifica el estado de tus pedidos recientes</p>
        <div className="mt-4 space-y-3">
          <div className="p-3 rounded-lg bg-green-50 border">Pedido ORD-12A34 · En camino · 10 min</div>
          <div className="p-3 rounded-lg bg-yellow-50 border">Pedido ORD-9XQ21 · Confirmado</div>
        </div>
      </aside>
    </div>
  );
}

function Restaurants(){
  const { restaurants, filters, setFilters, query, suggestions, addToCart } = useApp();
  const cats = useMemo(()=>['All', ...Array.from(new Set(restaurants.map(r=>r.category)))], [restaurants]);
  const filtered = useMemo(()=>{
    const q = query.toLowerCase();
    return restaurants.filter(r=> (filters.category==='All' || r.category===filters.category) && r.eta<=filters.maxEta && r.rating>=filters.minRating && (r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)) );
  }, [restaurants, filters, query]);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <aside className="lg:col-span-1 bg-white p-4 rounded-xl shadow">
        <h4 className="font-semibold mb-2">Filtros</h4>
        <select value={filters.category} onChange={e=>setFilters(f=>({...f, category:e.target.value}))} className="w-full p-2 border rounded mb-3">
          {cats.map(c=> <option key={c}>{c}</option>)}
        </select>
        <div className="mb-3">
          <label className="text-xs text-gray-500">Tiempo máximo: {filters.maxEta} min</label>
          <input type="range" min="10" max="60" value={filters.maxEta} onChange={e=>setFilters(f=>({...f, maxEta:Number(e.target.value)}))} className="w-full" />
        </div>
        <div>
          <label className="text-xs text-gray-500">Calificación mínima</label>
          <input type="number" min="0" max="5" step="0.1" value={filters.minRating} onChange={e=>setFilters(f=>({...f, minRating:Number(e.target.value)}))} className="w-full p-2 border rounded" />
        </div>
      </aside>

      <div className="lg:col-span-2">
        <div className="bg-white p-4 rounded-xl shadow mb-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">Resultados: {filtered.length}</div>
          <div className="text-sm text-gray-500">Sugerencias: {suggestions.length}</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map(r=> (
            <article key={r.id} className="bg-white rounded-xl p-4 shadow hover:shadow-lg transition">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-emerald-400 to-green-600 text-white flex items-center justify-center font-bold">{r.name.slice(0,1)}</div>
                <div>
                  <div className="font-semibold">{r.name}</div>
                  <div className="text-xs text-gray-500">{r.category} · {r.eta} min</div>
                </div>
                <div className="ml-auto font-semibold">{r.rating} ★</div>
              </div>
              <div className="mt-3 flex gap-2">
                <button className="flex-1 px-3 py-2 rounded-lg border" onClick={()=>addToCart({ id:`${r.id}-combo`, name:`${r.name} - Combo`, price:r.priceMean })}>Agregar</button>
                <button className="px-3 py-2 rounded-lg bg-indigo-600 text-white" onClick={()=>alert('Ver menú: '+r.name)}>Ver menú</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function CartView(){
  const { cart, changeQty } = useApp();
  const subtotal = useMemo(()=> cart.reduce((s,i)=> s + (i.price||10000)*i.qty, 0), [cart]);
  return (
    <div className="bg-white rounded-2xl p-6 shadow">
      <h3 className="text-xl font-semibold mb-4">Tu carrito</h3>
      <div className="space-y-3 max-h-72 overflow-auto">
        {cart.length ? cart.map(i=> (
          <div key={i.id} className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center">P</div>
            <div className="flex-1">
              <div className="font-medium">{i.name}</div>
              <div className="text-xs text-gray-500">{i.qty} x {formatMoney(i.price||10000)}</div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={()=>changeQty(i.id,-1)} className="px-2 py-1 border rounded">-</button>
              <button onClick={()=>changeQty(i.id,1)} className="px-2 py-1 border rounded">+</button>
            </div>
          </div>
        )) : <div className="text-gray-400">Tu carrito está vacío</div>}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-500">Subtotal</div>
        <div className="font-semibold">{formatMoney(subtotal)}</div>
      </div>
      <div className="mt-4 flex gap-3">
        <button className="flex-1 px-4 py-2 border rounded">Seguir comprando</button>
        <button className="flex-1 px-4 py-2 bg-emerald-500 text-white rounded">Pagar</button>
      </div>
    </div>
  );
}

function TrackView(){
  const { orderTrack } = useApp();
  return (
    <div className="bg-white rounded-2xl p-6 shadow">
      <h3 className="text-xl font-semibold mb-4">Seguimiento de pedido</h3>
      {orderTrack ? (
        <div>
          <div className="text-sm text-gray-500 mb-2">Ref: {orderTrack.ref}</div>
          <div className="my-3 h-3 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-pink-500 to-red-500" style={{width:`${orderTrack.progress}%`}} />
          </div>
          <div>Estado: <strong>{orderTrack.status}</strong></div>
        </div>
      ) : (
        <div className="text-gray-400">No hay pedidos en curso</div>
      )}
    </div>
  );
}

function ProfileView(){
  const { user, setUser, orders } = useApp();
  return (
    <div className="bg-white rounded-2xl p-6 shadow">
      {!user ? (
        <div>
          <h3 className="text-lg font-semibold">Inicia sesión</h3>
          <LoginForm />
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center">U</div>
            <div>
              <div className="font-semibold">{user.name}</div>
              <div className="text-xs text-gray-500">{user.email}</div>
            </div>
            <div className="ml-auto">
              <button className="px-3 py-2 border rounded" onClick={()=>setUser(null)}>Cerrar sesión</button>
            </div>
          </div>

          <h4 className="font-semibold mb-2">Pedidos anteriores</h4>
          <div className="space-y-2">
            {orders.length ? orders.map(o=> (
              <div key={o.ref} className="p-3 rounded-md bg-gray-50 border">{o.ref} · {o.status} · {formatMoney(o.total)}</div>
            )) : <div className="text-gray-400">No hay pedidos</div>}
          </div>
        </div>
      )}
    </div>
  );
}

function LoginForm(){
  const { fakeLogin } = useApp();
  function onSubmit(e){ e.preventDefault(); const form = Object.fromEntries(new FormData(e.target)); fakeLogin({ email: form.email, password: form.password }); }
  return (
    <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-3">
      <input name="email" type="email" placeholder="Correo" required className="p-3 border rounded" />
      <input name="password" type="password" placeholder="Contraseña" required className="p-3 border rounded" />
      <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Entrar</button>
    </form>
  );
}

// --- App principal con provider y navegación de pestañas
export default function App(){
  const [restaurants] = useState(SAMPLE_RESTAURANTS);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [filters, setFilters] = useState({ category: 'All', maxEta: 60, minRating: 0 });
  const [cart, setCart] = useLocalState('cart_v3', []);
  const [user, setUser] = useLocalState('user_v3', null);
  const [orders, setOrders] = useLocalState('orders_v3', []);
  const [active, setActive] = useLocalState('tab_active_v1', 'Inicio');
  const [orderTrack, setOrderTrack] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(()=>{ gsap.from('header',{opacity:0, y:-8, duration:0.6}); },[]);

  useEffect(()=>{
    if(!query) return setSuggestions([]);
    const q = query.toLowerCase();
    const res = restaurants.filter(r=> r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
    setSuggestions(res.slice(0,6));
  },[query, restaurants]);

  function addToCart(item){ setCart(prev=>{ const found = prev.find(p=>p.id===item.id); if(found) return prev.map(p=>p.id===item.id?{...p, qty:p.qty+1}:p); return [...prev, {...item, qty:1}]; }); setActive('Carrito'); }
  function changeQty(id, delta){ setCart(prev=> prev.map(i=> i.id===id?{...i, qty:Math.max(0, i.qty+delta)}:i).filter(i=>i.qty>0) ); }

  function fakeLogin(values){ if(!values.email||!values.password) return null; const u = { id:Date.now(), name: values.email.split('@')[0], email: values.email }; setUser(u); }

  function startOrder(formData){ if(!cart.length) return; const ref = 'ORD-'+Date.now().toString(36).toUpperCase().slice(-8); const total = cart.reduce((s,i)=> s + (i.price||10000)*i.qty, 0); const order = { ref, status:'confirmed', eta:30, progress:5, items:cart, total }; setOrders(prev=>[order,...prev]); setOrderTrack(order); setCart([]);
    const interval = setInterval(()=>{ setOrderTrack(o=>{ if(!o){ clearInterval(interval); return null } const next = {...o, progress: Math.min(100, o.progress + Math.floor(Math.random()*20)+10)}; if(next.progress>=100){ next.status='delivered'; clearInterval(interval); } return next; }); }, 3000);
  }

  const value = {
    restaurants, query, setQuery, suggestions, filters, setFilters,
    cart, setCart, addToCart, changeQty, user, setUser, fakeLogin, orders, setOrders,
    orderTrack, setOrderTrack
  };

  return (
    <AppContext.Provider value={value}>
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-900">
        <Navbar active={active} setActive={setActive} toggleMenu={()=>setMenuOpen(v=>!v)} />

        <div className="md:hidden">
          <AnimatePresence>
            {menuOpen && (
              <motion.nav initial={{height:0, opacity:0}} animate={{height:'auto', opacity:1}} exit={{height:0, opacity:0}} className="bg-white border-b">
                <div className="px-4 py-2 flex flex-col gap-2">
                  {['Inicio','Restaurantes','Carrito','Seguimiento','Perfil'].map(tab=> (
                    <button key={tab} onClick={()=>{ setActive(tab); setMenuOpen(false); }} className="text-left px-3 py-2 rounded">{tab}</button>
                  ))}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>

        <main>
          <Tabs active={active} />
        </main>

        <footer className="mt-12 bg-white border-t">
          <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="font-bold">Domicilios Pro</div>
              <div className="text-xs text-gray-500">© {new Date().getFullYear()} · Términos · Privacidad</div>
            </div>
            <div className="flex items-center gap-4">
              <a className="text-sm text-gray-500">Contacto</a>
              <a className="text-sm text-gray-500">Instagram</a>
              <a className="text-sm text-gray-500">Twitter</a>
            </div>
          </div>
        </footer>
      </div>
    </AppContext.Provider>
  );
}
