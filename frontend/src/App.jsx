import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate } from "react-router-dom";

const fallbackProducts = [
  { id: "sky-blue-embroidered-gown", name: "Sky Blue Embroidered Evening Gown", price: 36999, image: "/products/f1.jpg", detail: "Delicate embroidery with a graceful evening silhouette." },
  { id: "wine-red-velvet-gown", name: "Wine Red Velvet Evening Gown", price: 42999, image: "/products/f3.jpg", detail: "Rich velvet texture for unforgettable celebrations." },
  { id: "lavender-ombre-tulle-gown", name: "Lavender Ombre Tulle Princess Gown", price: 39999, image: "/products/f4.jpg", detail: "Dreamlike layers of tulle with a soft ombré finish." }
];

const money = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(amount);

function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem("elora-cart") || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function Header({ count, user, onLogout }) {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="ELORA home"><img src="/mylogo.png" alt="ELORA" /></Link>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/shop">Shop</NavLink>
        <NavLink to="/journal">Journal</NavLink>
        <NavLink to="/our-story">Our Story</NavLink>
        <NavLink to="/contact">Contact</NavLink>
        <NavLink to={user ? "/account" : "/login"}>{user ? "My Account" : "Sign in"}</NavLink>
        <NavLink className="cart-link" to="/cart" aria-label={`Shopping bag, ${count} items`}>Bag ({count})</NavLink>
      </nav>
    </header>
  );
}

function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">
      <Link className="product-image" to={`/shop#${product.id}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
      </Link>
      <div className="product-info">
        <div><h3>{product.name}</h3><p>{money(product.price)}</p></div>
        <button className="text-button" onClick={() => onAdd(product)}>Add to bag</button>
      </div>
    </article>
  );
}

function Home({ products, onAdd }) {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">THE ELORA COLLECTION</span>
          <h1>For moments<br />that become memories.</h1>
          <p>Discover thoughtfully curated bridal and evening gowns, made to make every celebration feel extraordinary.</p>
          <Link className="primary-button" to="/shop">Explore the collection</Link>
        </div>
      </section>
      <section className="featured-section">
        <div className="section-heading"><span className="eyebrow">CURATED FOR YOU</span><h2>Pieces to remember</h2><p>Statement silhouettes for celebrations that deserve something special.</p></div>
        <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div>
        <div className="center-action"><Link className="outline-button" to="/shop">View all pieces</Link></div>
      </section>
      <section className="brand-note"><span className="eyebrow">A WORLD OF ELORA</span><h2>Effortless elegance.<br />Every special moment.</h2><p>Thoughtfully chosen gowns for the moments you will treasure forever.</p></section>
    </main>
  );
}

function Shop({ products, onAdd, catalogStatus }) {
  return (
    <main className="content-page">
      <div className="page-heading"><span className="eyebrow">THE ELORA EDIT</span><h1>The Collection</h1><p>Find the gown that makes your moment unforgettable.</p></div>
      <div className="catalog-note" role="status">{catalogStatus === "fallback" ? "Preview collection · Live catalogue will appear when the API is connected." : "Explore the ELORA collection."}</div>
      <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div>
    </main>
  );
}

function Cart({ cart, onQuantity, onRemove }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return (
    <main className="content-page cart-page">
      <div className="page-heading"><span className="eyebrow">YOUR ELORA SELECTION</span><h1>Your Shopping Bag</h1></div>
      {cart.length === 0 ? <div className="empty-cart"><p>Your bag is waiting for something beautiful.</p><Link className="primary-button" to="/shop">Discover the collection</Link></div> : (
        <div className="cart-layout">
          <div className="cart-items">{cart.map((item) => (
            <article className="cart-item" key={item.id}>
              <img src={item.image} alt={item.name} />
              <div className="cart-item-copy"><h2>{item.name}</h2><p>{money(item.price)}</p><div className="quantity-control"><button aria-label={`Decrease ${item.name} quantity`} onClick={() => onQuantity(item.id, item.quantity - 1)}>−</button><span>{item.quantity}</span><button aria-label={`Increase ${item.name} quantity`} onClick={() => onQuantity(item.id, item.quantity + 1)}>+</button></div></div>
              <div className="cart-item-end"><strong>{money(item.price * item.quantity)}</strong><button className="remove-button" onClick={() => onRemove(item.id)}>Remove</button></div>
            </article>
          ))}</div>
          <aside className="order-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Shipping</span><strong>Calculated at checkout</strong></div><div className="summary-total"><span>Total</span><strong>{money(subtotal)}</strong></div><button className="primary-button checkout-button" disabled>Checkout coming soon</button><p>Secure checkout will be available when the order and payment services are connected.</p></aside>
        </div>
      )}
    </main>
  );
}

function EditorialPage({ title, eyebrow, children }) {
  return <main className="content-page editorial-page"><div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{children}</div></main>;
}

function AuthPage({ mode, onAuthenticated }) {\n  const navigate = useNavigate();\n  const isRegister = mode === "register";\n  const [fullName, setFullName] = useState("");\n  const [email, setEmail] = useState("");\n  const [phone, setPhone] = useState("");\n  const [password, setPassword] = useState("");\n  const [message, setMessage] = useState("");\n  const [busy, setBusy] = useState(false);\n\n  async function submit(event) {\n    event.preventDefault();\n    setMessage("");\n    setBusy(true);\n    try {\n      const response = await fetch(`${API_BASE_URL}/auth/${isRegister ? "register" : "login"}`, {\n        method: "POST",\n        credentials: "include",\n        headers: { "Content-Type": "application/json" },\n        body: JSON.stringify(isRegister ? { fullName, email, phone, password } : { email, password })\n      });\n      const result = await response.json();\n      if (!response.ok || !result.success) throw new Error(result.message || "Unable to complete your request.");\n      onAuthenticated(result.data.user);\n      navigate("/account");\n    } catch (error) {\n      setMessage(error.message || "Something went wrong. Please try again.");\n    } finally {\n      setBusy(false);\n    }\n  }\n\n  return (\n    <main className="content-page auth-page">\n      <section className="auth-card">\n        <span className="eyebrow">{isRegister ? "JOIN THE HOUSE OF ELORA" : "WELCOME BACK"}</span>\n        <h1>{isRegister ? "Create your account" : "Sign in to ELORA"}</h1>\n        <p>{isRegister ? "Create an account to keep your ELORA experience close." : "Sign in to continue your ELORA experience."}</p>\n        <form onSubmit={submit}>\n          {isRegister && <label>Full name<input autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} minLength={2} maxLength={120} required /></label>}\n          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={190} required /></label>\n          {isRegister && <label>Phone number <span>(optional)</span><input type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={30} /></label>}\n          <label>Password<input type="password" autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} minLength={isRegister ? 8 : 1} maxLength={72} required /></label>\n          {message && <p className="form-message" role="alert">{message}</p>}\n          <button className="primary-button auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}</button>\n        </form>\n        <p className="auth-switch">{isRegister ? "Already have an account?" : "New to ELORA?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>\n      </section>\n    </main>\n  );\n}\n\nfunction AccountPage({ user, onLogout }) {\n  return <main className="content-page auth-page"><section className="auth-card account-card"><span className="eyebrow">YOUR ELORA ACCOUNT</span><h1>Welcome, {user.fullName}</h1><p>Your account details are shown below.</p><dl><div><dt>Name</dt><dd>{user.fullName}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Phone</dt><dd>{user.phone || "Not provided"}</dd></div></dl><button className="outline-button" onClick={onLogout}>Sign out</button></section></main>;\n}\n\nfunction Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-brand"><img src="/mylogo.png" alt="ELORA" /><p>Elegance, thoughtfully chosen for your most unforgettable moments.</p></div>
      <div><h3>Explore</h3><Link to="/our-story">Our Story</Link><Link to="/shop">Shop Collections</Link><Link to="/journal">The Journal</Link></div>
      <div><h3>Customer Care</h3><Link to="/contact">Contact Us</Link><Link to="/cart">Shopping Bag</Link></div>
      <div><h3>Follow ELORA</h3><p>Discover our latest collections and style inspiration.</p></div>
      <small>© 2026 ELORA. All Rights Reserved.</small>
    </footer>
  );
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

export default function App() {
  const [catalogProducts, setCatalogProducts] = useState(fallbackProducts);
  const [catalogStatus, setCatalogStatus] = useState("fallback");
  const [cart, setCart] = useState(readCart);\n  const [user, setUser] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadProducts() {
      try {
        const response = await fetch(API_BASE_URL + "/products", { signal: controller.signal });
        if (!response.ok) throw new Error("Product request failed");
        const result = await response.json();
        if (!result.success || !Array.isArray(result.data)) throw new Error("Unexpected product response");
        const liveProducts = result.data.map((product) => ({
          ...product,
          id: product.slug,
          price: Number(product.price),
          image: product.image?.startsWith("/") ? product.image : "/" + (product.image || "")
        }));
        if (liveProducts.length > 0) {
          setCatalogProducts(liveProducts);
          setCatalogStatus("live");
        }
      } catch (error) {
        if (error.name !== "AbortError") setCatalogStatus("fallback");
      }
    }
    loadProducts();
    return () => controller.abort();
  }, []);
  useEffect(() => { localStorage.setItem("elora-cart", JSON.stringify(cart)); }, [cart]);\n  useEffect(() => {\n    const controller = new AbortController();\n    fetch(`${API_BASE_URL}/auth/me`, { credentials: "include", signal: controller.signal })\n      .then(async (response) => {\n        if (!response.ok) return null;\n        const result = await response.json();\n        return result.success ? result.data.user : null;\n      })\n      .then((currentUser) => { if (!controller.signal.aborted) setUser(currentUser); })\n      .catch(() => {});\n    return () => controller.abort();\n  }, []);
  const count = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  function addToCart(product) {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { ...product, quantity: 1 }];
    });
  }
  async function logout() {\n    try {\n      await fetch(`${API_BASE_URL}/auth/logout`, { method: "POST", credentials: "include" });\n    } finally {\n      setUser(null);\n    }\n  }\n  function changeQuantity(id, quantity) {
    setCart((current) => quantity < 1 ? current.filter((item) => item.id !== id) : current.map((item) => item.id === id ? { ...item, quantity } : item));
  }
  return <>
    <Header count={count} user={user} onLogout={logout} />
    <Routes>
      <Route path="/" element={<Home products={catalogProducts} onAdd={addToCart} />} />
      <Route path="/shop" element={<Shop products={catalogProducts} onAdd={addToCart} catalogStatus={catalogStatus} />} />
      <Route path="/journal" element={<EditorialPage eyebrow="NOTES FROM ELORA" title="The Journal"><p>Style notes, celebration inspiration and stories behind the details.</p></EditorialPage>} />
      <Route path="/our-story" element={<EditorialPage eyebrow="THE HOUSE OF ELORA" title="Our Story"><p>Created around the belief that every meaningful occasion deserves a beautiful expression.</p></EditorialPage>} />
      <Route path="/contact" element={<EditorialPage eyebrow="WE ARE HERE TO HELP" title="Let's Connect"><p>For collection enquiries and customer care, our contact experience is coming soon.</p></EditorialPage>} />
      <Route path="/cart" element={<Cart cart={cart} onQuantity={changeQuantity} onRemove={(id) => setCart((current) => current.filter((item) => item.id !== id))} />} />\n      <Route path="/login" element={<AuthPage mode="login" onAuthenticated={setUser} />} />\n      <Route path="/register" element={<AuthPage mode="register" onAuthenticated={setUser} />} />\n      <Route path="/account" element={user ? <AccountPage user={user} onLogout={logout} /> : <AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="*" element={<EditorialPage eyebrow="ELORA" title="Page not found"><Link className="primary-button" to="/">Return home</Link></EditorialPage>} />
    </Routes>
    <Footer />
  </>;
}
