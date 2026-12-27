import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";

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

function Header({ count }) {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="ELORA home"><img src="/mylogo.png" alt="ELORA" /></Link>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/shop">Shop</NavLink>
        <NavLink to="/journal">Journal</NavLink>
        <NavLink to="/our-story">Our Story</NavLink>
        <NavLink to="/contact">Contact</NavLink>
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
  useEffect(() => { localStorage.setItem("elora-cart", JSON.stringify(cart)); }, [cart]);
  const count = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  function addToCart(product) {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { ...product, quantity: 1 }];
    });
  }
  function changeQuantity(id, quantity) {
    setCart((current) => quantity < 1 ? current.filter((item) => item.id !== id) : current.map((item) => item.id === id ? { ...item, quantity } : item));
  }
  return <>
    <Header count={count} />
    <Routes>
      <Route path="/" element={<Home products={catalogProducts} onAdd={addToCart} />} />
      <Route path="/shop" element={<Shop products={catalogProducts} onAdd={addToCart} catalogStatus={catalogStatus} />} />
      <Route path="/journal" element={<EditorialPage eyebrow="NOTES FROM ELORA" title="The Journal"><p>Style notes, celebration inspiration and stories behind the details.</p></EditorialPage>} />
      <Route path="/our-story" element={<EditorialPage eyebrow="THE HOUSE OF ELORA" title="Our Story"><p>Created around the belief that every meaningful occasion deserves a beautiful expression.</p></EditorialPage>} />
      <Route path="/contact" element={<EditorialPage eyebrow="WE ARE HERE TO HELP" title="Let's Connect"><p>For collection enquiries and customer care, our contact experience is coming soon.</p></EditorialPage>} />
      <Route path="/cart" element={<Cart cart={cart} onQuantity={changeQuantity} onRemove={(id) => setCart((current) => current.filter((item) => item.id !== id))} />} />
      <Route path="*" element={<EditorialPage eyebrow="ELORA" title="Page not found"><Link className="primary-button" to="/">Return home</Link></EditorialPage>} />
    </Routes>
    <Footer />
  </>;
}
