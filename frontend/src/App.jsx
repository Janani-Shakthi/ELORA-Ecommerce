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

function AuthPage({ mode, onAuthenticated }) {
  const navigate = useNavigate();
  const isRegister = mode === "register";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? { fullName, email, phone, password } : { email, password })
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to complete your request.");

      const guestItems = readCart();
      let mergeWarning = "";
      if (guestItems.length > 0) {
        try {
          const mergeResponse = await fetch(`${API_BASE_URL}/cart/merge`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: guestItems.map((item) => ({ productSlug: item.id, quantity: item.quantity }))
            })
          });
          const mergeResult = await mergeResponse.json();
          if (!mergeResponse.ok || !mergeResult.success) {
            mergeWarning = mergeResult.message || "Your guest bag could not be merged. It has been kept on this device.";
          } else {
            localStorage.removeItem("elora-cart");
          }
        } catch {
          mergeWarning = "Your guest bag could not be merged. It has been kept on this device.";
        }
      }

      onAuthenticated(result.data.user);
      if (mergeWarning) window.alert(mergeWarning);
      navigate("/account");
    } catch (error) {
      setMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="content-page auth-page">
      <section className="auth-card">
        <span className="eyebrow">{isRegister ? "JOIN THE HOUSE OF ELORA" : "WELCOME BACK"}</span>
        <h1>{isRegister ? "Create your account" : "Sign in to ELORA"}</h1>
        <p>{isRegister ? "Create an account to keep your ELORA experience close." : "Sign in to continue your ELORA experience."}</p>
        <form onSubmit={submit}>
          {isRegister && <label>Full name<input autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} minLength={2} maxLength={120} required /></label>}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={190} required /></label>
          {isRegister && <label>Phone number <span>(optional)</span><input type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={30} /></label>}
          <label>Password<input type="password" autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} minLength={isRegister ? 8 : 1} maxLength={72} required /></label>
          {message && <p className="form-message" role="alert">{message}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}</button>
        </form>
        <p className="auth-switch">{isRegister ? "Already have an account?" : "New to ELORA?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
      </section>
    </main>
  );
}


function AddressesPage() {
  const blank = { recipientName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", postalCode: "", country: "India", isDefault: false };
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const response = await fetch(API_BASE_URL + "/addresses", { credentials: "include" });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message || "Unable to load addresses.");
    setAddresses(result.data);
  }
  useEffect(() => { load().catch((error) => setMessage(error.message)); }, []);
  function change(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }
  function edit(address) {
    setEditingId(address.id);
    setForm({ ...address, isDefault: Boolean(address.isDefault) });
    setMessage("");
  }
  function reset() { setEditingId(null); setForm(blank); }
  async function save(event) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch(API_BASE_URL + "/addresses" + (editingId ? "/" + editingId : ""), {
        method: editingId ? "PATCH" : "POST", credentials: "include",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to save address.");
      await load(); reset(); setMessage("Address saved successfully.");
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  async function setDefault(id) {
    try {
      const response = await fetch(API_BASE_URL + "/addresses/" + id + "/default", { method: "POST", credentials: "include" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to update default address.");
      setAddresses(result.data); setMessage("Default address updated.");
    } catch (error) { setMessage(error.message); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this saved delivery address?")) return;
    try {
      const response = await fetch(API_BASE_URL + "/addresses/" + id, { method: "DELETE", credentials: "include" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to delete address.");
      setAddresses(result.data); if (editingId === id) reset(); setMessage("Address deleted.");
    } catch (error) { setMessage(error.message); }
  }
  return <main className="content-page address-page">
    <div className="page-heading"><span className="eyebrow">YOUR ELORA ACCOUNT</span><h1>Delivery Addresses</h1><p>Keep your preferred delivery details close at hand.</p></div>
    <div className="address-layout">
      <section className="address-form-card"><span className="eyebrow">{editingId ? "EDIT DETAILS" : "NEW DELIVERY ADDRESS"}</span><h2>{editingId ? "Update your address" : "Add an address"}</h2>
        <form onSubmit={save}>
          <label>Recipient name<input name="recipientName" autoComplete="name" value={form.recipientName} onChange={change} required minLength={2} maxLength={120} /></label>
          <label>Phone number<input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={change} required minLength={7} maxLength={30} /></label>
          <label>Address line 1<input name="addressLine1" autoComplete="address-line1" value={form.addressLine1} onChange={change} required minLength={4} maxLength={200} /></label>
          <label>Address line 2 (optional)<input name="addressLine2" autoComplete="address-line2" value={form.addressLine2 || ""} onChange={change} maxLength={200} /></label>
          <div className="address-form-row"><label>City<input name="city" value={form.city} onChange={change} required minLength={2} maxLength={100} /></label><label>State<input name="state" value={form.state} onChange={change} required minLength={2} maxLength={100} /></label></div>
          <div className="address-form-row"><label>PIN / Postal code<input name="postalCode" autoComplete="postal-code" value={form.postalCode} onChange={change} required minLength={3} maxLength={20} /></label><label>Country<input name="country" autoComplete="country-name" value={form.country} onChange={change} required minLength={2} maxLength={100} /></label></div>
          <label className="default-checkbox"><input type="checkbox" name="isDefault" checked={Boolean(form.isDefault)} onChange={change} /> Set as default delivery address</label>
          {message && <p className="address-message" role="status">{message}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Save address"}</button>
          {editingId && <button className="outline-button address-cancel" type="button" onClick={reset}>Cancel editing</button>}
        </form>
      </section>
      <section className="saved-addresses"><div className="address-list-heading"><span className="eyebrow">SAVED DETAILS</span><h2>Your addresses ({addresses.length})</h2></div>
        {addresses.length === 0 ? <p className="address-empty">No saved addresses yet. Add your first delivery address.</p> : addresses.map((address) => <article className="saved-address-card" key={address.id}>
          <div className="saved-address-top"><strong>{address.recipientName}</strong>{address.isDefault && <span className="default-label">DEFAULT</span>}</div>
          <p>{address.addressLine1}{address.addressLine2 ? ", " + address.addressLine2 : ""}<br />{address.city}, {address.state} {address.postalCode}<br />{address.country}</p>
          <p className="saved-address-phone">{address.phone}</p>
          <div className="address-actions"><button className="text-button" onClick={() => edit(address)}>Edit</button>{!address.isDefault && <button className="text-button" onClick={() => setDefault(address.id)}>Set as default</button>}<button className="remove-button" onClick={() => remove(address.id)}>Delete</button></div>
        </article>)}
      </section>
    </div>
  </main>;
}

function AccountPage({ user, onLogout }) {
  return <main className="content-page auth-page"><section className="auth-card account-card"><span className="eyebrow">YOUR ELORA ACCOUNT</span><h1>Welcome, {user.fullName}</h1><p>Your account details are shown below.</p><dl><div><dt>Name</dt><dd>{user.fullName}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Phone</dt><dd>{user.phone || "Not provided"}</dd></div></dl><Link className="outline-button" to="/account/addresses">Manage delivery addresses</Link><button className="outline-button" onClick={onLogout}>Sign out</button></section></main>;
}

function Footer() {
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
  const [cart, setCart] = useState(readCart);
  const [user, setUser] = useState(null);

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
  useEffect(() => { if (!user) localStorage.setItem("elora-cart", JSON.stringify(cart)); }, [cart, user]);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/auth/me`, { credentials: "include", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return null;
        const result = await response.json();
        return result.success ? result.data.user : null;
      })
      .then((currentUser) => { if (!controller.signal.aborted) setUser(currentUser); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch(`${API_BASE_URL}/cart`, { credentials: "include" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to load your shopping bag.");
        return result.data;
      })
      .then((data) => {
        if (active) setCart(data.items.map((item) => ({
          id: item.slug, productId: item.productId, name: item.name,
          price: Number(item.price), image: item.image, quantity: item.quantity
        })));
      })
      .catch((error) => { if (active) console.error(error); });
    return () => { active = false; };
  }, [user]);
  const count = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  async function addToCart(product) {
    if (user) {
      try {
        const response = await fetch(`${API_BASE_URL}/cart/items`, {
          method: "POST", credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productSlug: product.id, quantity: 1 })
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to add this gown.");
        setCart(result.data.items.map((item) => ({
          id: item.slug, productId: item.productId, name: item.name,
          price: Number(item.price), image: item.image, quantity: item.quantity
        })));
      } catch (error) { window.alert(error.message); }
      return;
    }
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { ...product, quantity: 1 }];
    });
  }
  async function logout() {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, { method: "POST", credentials: "include" });
    } finally {
      setCart(readCart());
      setUser(null);
    }
  }
  async function changeQuantity(id, quantity) {
    if (user) {
      const item = cart.find((entry) => entry.id === id);
      if (!item?.productId) return;
      try {
        const response = await fetch(`${API_BASE_URL}/cart/items/${item.productId}`, {
          method: "PATCH", credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: Math.max(0, quantity) })
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to update your shopping bag.");
        setCart(result.data.items.map((entry) => ({
          id: entry.slug, productId: entry.productId, name: entry.name,
          price: Number(entry.price), image: entry.image, quantity: entry.quantity
        })));
      } catch (error) { window.alert(error.message); }
      return;
    }
    setCart((current) => quantity < 1 ? current.filter((item) => item.id !== id) : current.map((item) => item.id === id ? { ...item, quantity } : item));
  }
  async function removeFromCart(id) {
    if (user) {
      const item = cart.find((entry) => entry.id === id);
      if (!item?.productId) return;
      try {
        const response = await fetch(`${API_BASE_URL}/cart/items/${item.productId}`, { method: "DELETE", credentials: "include" });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to remove this item.");
        setCart(result.data.items.map((entry) => ({
          id: entry.slug, productId: entry.productId, name: entry.name,
          price: Number(entry.price), image: entry.image, quantity: entry.quantity
        })));
      } catch (error) { window.alert(error.message); }
      return;
    }
    setCart((current) => current.filter((item) => item.id !== id));
  }
  return <>
    <Header count={count} user={user} onLogout={logout} />
    <Routes>
      <Route path="/" element={<Home products={catalogProducts} onAdd={addToCart} />} />
      <Route path="/shop" element={<Shop products={catalogProducts} onAdd={addToCart} catalogStatus={catalogStatus} />} />
      <Route path="/journal" element={<EditorialPage eyebrow="NOTES FROM ELORA" title="The Journal"><p>Style notes, celebration inspiration and stories behind the details.</p></EditorialPage>} />
      <Route path="/our-story" element={<EditorialPage eyebrow="THE HOUSE OF ELORA" title="Our Story"><p>Created around the belief that every meaningful occasion deserves a beautiful expression.</p></EditorialPage>} />
      <Route path="/contact" element={<EditorialPage eyebrow="WE ARE HERE TO HELP" title="Let's Connect"><p>For collection enquiries and customer care, our contact experience is coming soon.</p></EditorialPage>} />
      <Route path="/cart" element={<Cart cart={cart} onQuantity={changeQuantity} onRemove={removeFromCart} />} />
      <Route path="/login" element={<AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="/register" element={<AuthPage mode="register" onAuthenticated={setUser} />} />
      <Route path="/account" element={user ? <AccountPage user={user} onLogout={logout} /> : <AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="/account/addresses" element={user ? <AddressesPage /> : <AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="*" element={<EditorialPage eyebrow="ELORA" title="Page not found"><Link className="primary-button" to="/">Return home</Link></EditorialPage>} />
    </Routes>
    <Footer />
  </>;
}
