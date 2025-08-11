import React, { useEffect, useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import Lottie from "lottie-react";

const SAMPLE_RESTAURANTS = [
  { id: "r1", name: "La Pizzería", category: "Pizzas", rating: 4.7, eta: 30, img: null, promo: true },
  { id: "r2", name: "Sushi Express", category: "Sushi", rating: 4.8, eta: 25, img: null, promo: false },
  { id: "r3", name: "Burger House", category: "Hamburguesas", rating: 4.4, eta: 20, img: null, promo: true },
  { id: "r4", name: "Ensaladas Verde", category: "Ensaladas", rating: 4.6, eta: 18, img: null, promo: false },
  { id: "r5", name: "Dulce Postre", category: "Postres", rating: 4.9, eta: 15, img: null, promo: true }
];

function useLocalState(key, initial) {
  const [state, setState] = useState(() => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : initial } catch { return initial }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(state)) } catch {} }, [key, state]);
  return [state, setState];
}

export default function App() {
  const [restaurants] = useState(SAMPLE_RESTAURANTS);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [filters, setFilters] = useState({ category: "All", maxEta: 60, minRating: 0 });
  const [cart, setCart] = useLocalState("cart_v2", []);
  const [user, setUser] = useLocalState("user_v2", null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [orderTrack, setOrderTrack] = useState(null);
  const heroRef = useRef(null);

  useEffect(() => {
    gsap.from(heroRef.current, { opacity: 0, y: 20, duration: 0.8 });
  }, []);

  useEffect(() => {
    if (!query) return setSuggestions([]);
    const q = query.toLowerCase();
    const results = restaurants.filter(r => r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
    setSuggestions(results.slice(0, 5));
  }, [query, restaurants]);

  const filtered = useMemo(() => {
    return restaurants.filter(r => (filters.category === "All" || r.category === filters.category) && r.eta <= filters.maxEta && r.rating >= filters.minRating && r.name.toLowerCase().includes(query.toLowerCase()));
  }, [restaurants, filters, query]);

  function addToCart(item) {
    setCart(prev => {
      const found = prev.find(p => p.id === item.id);
      if (found) return prev.map(p => p.id === item.id ? { ...p, qty: p.qty + 1 } : p);
      return [...prev, { ...item, qty: 1 }];
    });
    setDrawerOpen(true);
  }

  function changeQty(id, delta) {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i).filter(i => i.qty > 0));
  }

  function fakeLogin(values) {
    if (!values.email || !values.password) return null;
    const u = { id: Date.now(), name: values.email.split("@")[0], email: values.email };
    setUser(u);
    setLoginOpen(false);
  }

  function startOrder() {
    if (!cart.length) return;
    const ref = `ORD-${Date.now().toString(36).toUpperCase().slice(-8)}`;
    const order = { ref, status: "confirmed", eta: 30, progress: 10, items: cart, total: cart.reduce((s, i) => s + (i.price || 10000) * i.qty, 0) };
    setOrderTrack(order);
    setCheckoutOpen(false);
    setCart([]);
    const interval = setInterval(() => {
      setOrderTrack(o => {
        if (!o) { clearInterval(interval); return null }
        const next = { ...o, progress: Math.min(100, o.progress + Math.floor(Math.random() * 20) + 10) };
        if (next.progress >= 100) { next.status = "delivered"; clearInterval(interval) }
        return next;
      });
    }, 3000);
  }

  const mapPlaceholder = (
    <div className="rounded-lg bg-gradient-to-br from-indigo-50 to-white border border-gray-100 shadow-sm h-44 flex items-center justify-center">
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none"><path d="M12 2C8.134 2 5 5.134 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.866-3.134-7-7-7z" stroke="#6366f1" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white text-gray-900">
      <header className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-red-500 rounded-xl flex items-center justify-center text-white font-extrabold">D</div>
          <div>
            <div className="font-semibold text-lg">Domicilios Pro</div>
            <div className="text-xs text-gray-500">Entrega rápida · Pago seguro</div>
          </div>
        </div>
        <div className="flex-1 max-w-2xl mx-6">
          <div className="relative">
            <input className="w-full border border-gray-200 rounded-full px-4 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-300" placeholder="Busca restaurantes o platos" value={query} onChange={e => setQuery(e.target.value)} />
            {suggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white shadow-md rounded-lg overflow-hidden z-30">
                {suggestions.map(s => (
                  <button key={s.id} className="w-full text-left px-4 py-3 hover:bg-gray-50" onClick={() => { setQuery(s.name); setSuggestions([]); }}>{s.name} <span className="text-xs text-gray-400">· {s.category}</span></button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!user ? (
            <button className="px-4 py-2 rounded-full border border-gray-200" onClick={() => setLoginOpen(true)}>Ingresar</button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="text-sm">Hola, {user.name}</div>
              <button className="px-4 py-2 rounded-full border border-gray-200" onClick={() => setUser(null)}>Cerrar</button>
            </div>
          )}
          <button className="relative" onClick={() => setDrawerOpen(v => !v)} aria-label="Abrir carrito">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center text-white font-semibold">C</div>
            <div className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">{cart.reduce((s, i) => s + i.qty, 0)}</div>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <section ref={heroRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <div className="md:col-span-2 bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-extrabold leading-tight">Pide comida y recibe en minutos</h1>
                <p className="text-gray-500">Descubre restaurantes populares y promociones exclusivas cerca de ti</p>
              </div>
              <div className="flex items-center gap-3">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="px-4 py-2 rounded-full bg-gradient-to-br from-pink-500 to-red-500 text-white font-semibold">Ordenar ahora</motion.button>
                <motion.button whileHover={{ scale: 1.03 }} className="px-4 py-2 rounded-full border border-gray-200">Ver promociones</motion.button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {restaurants.map(r => (
                <motion.div key={r.id} whileHover={{ y: -6 }} className="bg-gradient-to-br from-white to-indigo-50 rounded-xl p-4 shadow-sm border border-gray-100 flex flex-col gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold">{r.name.split(" ")[0].slice(0,1)}</div>
                    <div>
                      <div className="font-semibold">{r.name}</div>
                      <div className="text-xs text-gray-500">{r.category} · {r.eta} min</div>
                    </div>
                    <div className="ml-auto text-sm font-semibold">{r.rating} ★</div>
                  </div>
                  <div className="flex gap-2">
                    <button className="flex-1 px-3 py-2 rounded-lg bg-white border border-gray-200" onClick={() => addToCart({ id: `${r.id}-item`, name: `${r.name} - Plato`, price: 12000 })}>Agregar</button>
                    <button className="px-3 py-2 rounded-lg bg-gradient-to-br from-pink-500 to-red-500 text-white" onClick={() => alert('Abrir menú: ' + r.name)}>Ver menú</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <aside className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="mb-4">
              <div className="text-sm text-gray-500">Ubicación</div>
              {mapPlaceholder}
            </div>
            <div className="mb-4">
              <div className="text-sm text-gray-500">Filtros</div>
              <div className="flex flex-col gap-2 mt-2">
                <select className="p-2 border rounded-lg" value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
                  <option>All</option>
                  <option>Pizzas</option>
                  <option>Sushi</option>
                  <option>Hamburguesas</option>
                  <option>Ensaladas</option>
                  <option>Postres</option>
                </select>
                <div className="flex items-center gap-2">
                  <input type="range" min="10" max="60" value={filters.maxEta} onChange={e => setFilters(f => ({ ...f, maxEta: Number(e.target.value) }))} />
                  <div className="text-xs text-gray-500">{filters.maxEta} min</div>
                </div>
                <div className="flex items-center gap-2">
                  <input type="number" min="0" max="5" step="0.1" value={filters.minRating} onChange={e => setFilters(f => ({ ...f, minRating: Number(e.target.value) }))} className="w-24 p-2 border rounded-lg" />
                  <div className="text-xs text-gray-500">Calificación mínima</div>
                </div>
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Promociones destacadas</div>
              <div className="mt-3 grid gap-3">
                <div className="p-3 rounded-lg bg-gradient-to-r from-yellow-50 to-white border border-yellow-100">50% en tu primer pedido</div>
                <div className="p-3 rounded-lg bg-gradient-to-r from-indigo-50 to-white border border-indigo-100">Envío gratis en pedidos mayores a $30.000</div>
              </div>
            </div>
          </aside>
        </section>

        <section className="mt-8 bg-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Restaurantes</h2>
            <div className="text-sm text-gray-500">{filtered.length} resultados</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(r => (
              <div key={r.id} className="p-4 border rounded-lg flex flex-col gap-3 hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-md bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-bold">{r.name.slice(0,1)}</div>
                  <div>
                    <div className="font-semibold">{r.name}</div>
                    <div className="text-xs text-gray-500">{r.category} · {r.eta} min</div>
                  </div>
                  <div className="ml-auto text-sm font-semibold">{r.rating} ★</div>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-2 rounded-lg border" onClick={() => addToCart({ id: `${r.id}-item2`, name: `${r.name} - Combo`, price: 15000 })}>Agregar al carrito</button>
                  <button className="px-3 py-2 rounded-lg bg-indigo-600 text-white" onClick={() => alert('Abriendo: ' + r.name)}>Ver menú</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow">{mapPlaceholder}</div>
            <div className="bg-white p-6 rounded-2xl shadow">
              <h3 className="font-semibold mb-2">Califica tu experiencia</h3>
              <div className="flex flex-col gap-3">
                <textarea placeholder="Escribe un comentario" className="p-3 border rounded-md" />
                <div className="flex items-center gap-3">
                  <input type="range" min="1" max="5" defaultValue={5} />
                  <button className="px-4 py-2 rounded-lg bg-amber-400">Enviar</button>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow">
              <h3 className="font-semibold mb-2">Seguimiento de pedido</h3>
              <AnimatePresence>
                {orderTrack ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="text-sm text-gray-500">Ref: {orderTrack.ref}</div>
                    <div className="my-3 h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-pink-500 to-red-500" style={{ width: `${orderTrack.progress}%` }} />
                    </div>
                    <div className="text-sm">Estado: <strong>{orderTrack.status}</strong></div>
                  </motion.div>
                ) : (
                  <div className="text-sm text-gray-400">No hay pedidos en curso</div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

      </main>

      <footer className="border-t mt-12 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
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

      <AnimatePresence>
        {drawerOpen && (
          <motion.aside initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} className="fixed right-6 top-20 w-96 bg-white rounded-2xl shadow-2xl p-6 z-50">
            <div className="flex items-center justify-between mb-4">
              <div className="font-semibold">Carrito</div>
              <div className="text-sm text-gray-500">{cart.reduce((s, i) => s + i.qty, 0)} items</div>
            </div>
            <div className="flex flex-col gap-3 max-h-72 overflow-auto">
              {cart.length ? cart.map(i => (
                <div key={i.id} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center">P</div>
                  <div className="flex-1">
                    <div className="font-medium">{i.name}</div>
                    <div className="text-xs text-gray-500">{i.qty} x ${(i.price || 10000).toLocaleString()}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-2 py-1 border rounded" onClick={() => changeQty(i.id, -1)}>-</button>
                    <button className="px-2 py-1 border rounded" onClick={() => changeQty(i.id, 1)}>+</button>
                  </div>
                </div>
              )) : <div className="text-gray-400">Tu carrito está vacío</div>}
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm text-gray-500">Subtotal</div>
                <div className="font-semibold">${cart.reduce((s, i) => s + (i.price || 10000) * i.qty, 0).toLocaleString()}</div>
              </div>
              <div className="flex gap-3">
                <button className="flex-1 px-4 py-2 rounded-lg bg-gray-100" onClick={() => setDrawerOpen(false)}>Seguir comprando</button>
                <button className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-br from-pink-500 to-red-500 text-white" onClick={() => { setCheckoutOpen(true); }}>Pagar</button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {loginOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
            <div className="bg-white w-full max-w-md p-6 rounded-xl">
              <h3 className="text-lg font-semibold mb-3">Ingresar</h3>
              <form onSubmit={e => { e.preventDefault(); const form = Object.fromEntries(new FormData(e.target)); fakeLogin(form); }} className="flex flex-col gap-3">
                <input name="email" type="email" placeholder="Correo" className="p-3 border rounded" required />
                <input name="password" type="password" placeholder="Contraseña" className="p-3 border rounded" required />
                <div className="flex gap-3">
                  <button type="button" className="flex-1 p-3 border rounded" onClick={() => setLoginOpen(false)}>Cancelar</button>
                  <button type="submit" className="flex-1 p-3 bg-indigo-600 text-white rounded">Entrar</button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {checkoutOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
            <div className="bg-white w-full max-w-lg p-6 rounded-xl">
              <h3 className="text-lg font-semibold mb-3">Checkout</h3>
              <form onSubmit={e => { e.preventDefault(); startOrder(); }} className="flex flex-col gap-3">
                <input name="name" placeholder="Nombre" className="p-3 border rounded" required />
                <input name="phone" placeholder="Teléfono" className="p-3 border rounded" required />
                <input name="address" placeholder="Dirección" className="p-3 border rounded" required />
                <div className="flex gap-3">
                  <button type="button" className="flex-1 p-3 border rounded" onClick={() => setCheckoutOpen(false)}>Cancelar</button>
                  <button type="submit" className="flex-1 p-3 bg-emerald-500 text-white rounded">Confirmar pedido</button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
