import { useEffect, useState } from 'react'

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const price = (n) => `${Number(n).toFixed(2)} DH`

export default function App() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState(() => read('cart', {}))       // { id: quantité }
  const [favs, setFavs] = useState(() => read('favs', []))       // liste d'id
  const [open, setOpen] = useState(false)                        // panier ouvert ?
  const [onlyFavs, setOnlyFavs] = useState(false)
  const [message, setMessage] = useState('')

  // lit le catalogue dans le backend
  const load = () =>
    fetch('/api/products')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setProducts)
      .catch(() => setMessage('Catalogue indisponible. Vérifiez que le backend est lancé.'))

  useEffect(() => { load() }, [])
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('favs', JSON.stringify(favs)) }, [favs])

  const lines = products.filter((p) => cart[p.id]).map((p) => ({ ...p, quantity: cart[p.id] }))
  const count = lines.reduce((s, l) => s + l.quantity, 0)
  const total = lines.reduce((s, l) => s + l.quantity * l.price, 0)
  const shown = onlyFavs ? products.filter((p) => favs.includes(p.id)) : products

  const change = (id, delta) =>
    setCart((c) => {
      const next = { ...c, [id]: (c[id] || 0) + delta }
      if (next[id] <= 0) delete next[id]
      return next
    })
  const toggleFav = (id) =>
    setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

  // envoie la commande au backend
  async function order(e) {
    e.preventDefault()
    const form = e.target
    const customer = Object.fromEntries(new FormData(form))
    const items = lines.map((l) => ({ productId: l.id, quantity: l.quantity }))
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...customer, items }),
      })
      if (!res.ok) {
        setMessage(res.status === 409 ? 'Stock insuffisant. Réduisez la quantité.' : 'Commande refusée. Vérifiez vos informations.')
        return
      }
      const data = await res.json()
      setMessage(`Commande enregistrée. Votre référence : ${data.reference}`)
      setCart({})
      setOpen(false)
      form.reset()
      load()
    } catch {
      setMessage('Connexion impossible. Réessayez.')
    }
  }

  return (
    <>
      <nav className="navbar-glass">
        <a href="#top" className="logo">MiniShop</a>
        <button className="link" onClick={() => setOnlyFavs(!onlyFavs)}>
          {onlyFavs ? 'Tout voir' : `Favoris (${favs.length})`}
        </button>
        <button className="btn-add-cart" onClick={() => setOpen(true)}>Panier ({count})</button>
      </nav>

      <header className="hero" id="top">
        <div>
          <h1>De beaux objets pour votre quotidien</h1>
          <p>Choisissez, commandez, recevez. Sans créer de compte.</p>
          <a href="#catalogue" className="btn-add-cart">Voir la collection</a>
        </div>
        <div className="orb" aria-hidden="true"><i /><i /><i /></div>
      </header>

      {message && <p className="toast" role="status" onClick={() => setMessage('')}>{message} ✕</p>}

      <main id="catalogue">
        <h2>{onlyFavs ? 'Vos favoris' : 'La collection'}</h2>
        {shown.length === 0 && <p>Aucun produit à afficher pour le moment.</p>}
        <div className="grid">
          {shown.map((p) => (
            <article key={p.id} className="product-card-3d">
              <div className="visual">
                <span>{p.name.charAt(0)}</span>
                <button className="heart" aria-label="Favori" aria-pressed={favs.includes(p.id)} onClick={() => toggleFav(p.id)}>
                  {favs.includes(p.id) ? '♥' : '♡'}
                </button>
              </div>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div className="row">
                <strong>{price(p.price)}</strong>
                <small>{p.stock > 0 ? `${p.stock} en stock` : 'Épuisé'}</small>
              </div>
              <button className="btn-add-cart wide" disabled={(cart[p.id] || 0) >= p.stock} onClick={() => change(p.id, 1)}>
                Ajouter au panier
              </button>
            </article>
          ))}
        </div>
      </main>

      {open && <div className="veil" onClick={() => setOpen(false)} />}
      <aside className={open ? 'drawer open' : 'drawer'} inert={!open}>
        <div className="row">
          <h2>Votre panier</h2>
          <button className="link" onClick={() => setOpen(false)}>Fermer</button>
        </div>
        {lines.length === 0 && <p>Votre panier est vide. Ajoutez un produit de la collection.</p>}
        {lines.map((l) => (
          <div key={l.id} className="row">
            <span>{l.name}</span>
            <span className="qty">
              <button aria-label="Retirer un" onClick={() => change(l.id, -1)}>−</button>
              {l.quantity}
              <button aria-label="Ajouter un" disabled={l.quantity >= l.stock} onClick={() => change(l.id, 1)}>+</button>
            </span>
          </div>
        ))}
        {lines.length > 0 && (
          <form onSubmit={order}>
            <p className="total">Total : {price(total)}</p>
            <input name="customerName" placeholder="Nom complet" required />
            <input name="phone" placeholder="Téléphone" required />
            <input name="address" placeholder="Adresse de livraison" required />
            <button className="btn-add-cart wide">Confirmer la commande</button>
            {message && <p role="alert">{message}</p>}
          </form>
        )}
      </aside>
    </>
  )
}