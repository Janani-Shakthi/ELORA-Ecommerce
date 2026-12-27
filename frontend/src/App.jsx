import { Link, NavLink, Route, Routes } from "react-router-dom";

const navigation = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Journal", to: "/journal" },
  { label: "Our Story", to: "/our-story" },
  { label: "Contact", to: "/contact" }
];

function Header() {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="ELORA home">
        <img src="/img/mylogo.png" alt="ELORA" />
      </Link>
      <nav aria-label="Main navigation">
        {navigation.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === "/"}>
            {item.label}
          </NavLink>
        ))}
        <NavLink className="cart-link" to="/cart" aria-label="Shopping cart">Bag</NavLink>
      </nav>
    </header>
  );
}

function Home() {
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
      <section className="intro">
        <span className="eyebrow">A WORLD OF ELORA</span>
        <h2>Effortless elegance. Every special moment.</h2>
        <p>Our new React storefront is taking shape. The original HTML experience remains safely available on the main branch while we migrate each page and feature.</p>
      </section>
    </main>
  );
}

function ComingSoon({ title }) {
  return (
    <main className="page-placeholder">
      <span className="eyebrow">THE ELORA EXPERIENCE</span>
      <h1>{title}</h1>
      <p>This page is part of the React migration and will be connected to the ELORA product and order APIs.</p>
      <Link className="primary-button" to="/">Back to home</Link>
    </main>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <img src="/img/mylogo.png" alt="ELORA" />
        <p>Elegance, thoughtfully crafted for your most unforgettable moments.</p>
      </div>
      <div><h3>Explore</h3><Link to="/our-story">Our Story</Link><Link to="/shop">Shop Collections</Link><Link to="/journal">The Journal</Link></div>
      <div><h3>Customer Care</h3><Link to="/contact">Contact Us</Link><Link to="/cart">Order & Cart</Link></div>
      <div><h3>Follow ELORA</h3><p>Discover our latest collections and style inspiration.</p></div>
      <small>© 2026 ELORA. All Rights Reserved.</small>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<ComingSoon title="The Collection" />} />
        <Route path="/journal" element={<ComingSoon title="The ELORA Journal" />} />
        <Route path="/our-story" element={<ComingSoon title="Our Story" />} />
        <Route path="/contact" element={<ComingSoon title="Let's Connect" />} />
        <Route path="/cart" element={<ComingSoon title="Your Shopping Bag" />} />
        <Route path="*" element={<ComingSoon title="Page not found" />} />
      </Routes>
      <Footer />
    </>
  );
}
