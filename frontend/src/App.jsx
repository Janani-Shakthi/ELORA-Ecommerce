import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";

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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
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
        <NavLink className="cart-link" to="/cart" aria-label={`Shopping bag, ${count} items`}><svg className="nav-bag-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg><span>Bag</span><span className="cart-count">{count}</span></NavLink>
      </nav>
    </header>
  );
}

function NewsletterForm({ className = "" }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    setMessage("");
    try {
      const response = await fetch(`${API_BASE_URL}/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to subscribe right now. Please try again.");
      setStatus("success");
      setMessage(result.message);
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "Unable to subscribe right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`newsletter-form-wrap ${className}`}>
      <form onSubmit={handleSubmit}>
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" aria-label="Your email address" autoComplete="email" required disabled={busy} />
        <button type="submit" disabled={busy}>{busy ? "Please wait…" : "Sign Up"}</button>
      </form>
      {message && <p className={`newsletter-feedback ${status}`} role="status">{message}</p>}
    </div>
  );
}

function ProductCard({ product, onAdd, shopCard = false }) {
  const [adding, setAdding] = useState(false);
  async function handleAdd() {
    setAdding(true);
    try { await onAdd(product); }
    finally { setAdding(false); }
  }
  return (
    <article className={shopCard ? "product-card shop-product-card" : "product-card"}>
      <Link className="product-image" to={product.sku === "EL-SIG-001" ? `/product/${product.id}` : `/shop#${product.id}`} aria-label={`View details for ${product.name}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
      </Link>
      <div className="product-info">
        <div className="product-copy">
          {shopCard && <span className="product-brand">ELORA</span>}
          <h3>{product.name}</h3>
          {shopCard && <div className="product-rating" aria-label="Rated 4 out of 5 stars">★★★★<span>★</span></div>}
          <p>{money(product.price)}</p>
        </div>
        <button className="text-button add-to-bag-button" onClick={handleAdd} disabled={adding} aria-label={adding ? "Adding to bag" : `Add ${product.name} to bag`}>{adding ? "…" : <svg className="product-bag-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>}</button>
      </div>
    </article>
  );
}

function Home({ products, onAdd }) {
  const byOriginalCatalogueOrder = (left, right) => String(left.sku || "").localeCompare(String(right.sku || ""), undefined, { numeric: true });
  // Keep the homepage Signature Collection separate from the Shop catalogue.
  const signature = products.filter((product) => /^EL-SIG-\d{3}$/.test(product.sku || "")).sort(byOriginalCatalogueOrder);
  const arrivals = products.filter((product) => /^EL-HOME-0(1[3-9]|20)$/.test(product.sku || "")).sort(byOriginalCatalogueOrder);
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <span>THE BRIDAL COLLECTION</span>
          <h1>Find Your Dream Dress</h1>
          <p>Elegance made for your special moments</p>
          <Link className="home-hero-cta" to="/shop">Explore Collection</Link>
        </div>
      </section>

      <section className="home-benefits" aria-label="ELORA shopping benefits">
        <div className="home-benefit"><img src="/features/f1.png" alt="" /><strong>Complimentary Shipping</strong></div>
        <div className="home-benefit"><img src="/features/f2.png" alt="" /><strong>Personal Assistance</strong></div>
        <div className="home-benefit"><img src="/features/f6.png" alt="" /><strong>Exclusive Offers</strong></div>
        <div className="home-benefit"><img src="/features/f4.png" alt="" /><strong>Special Collection Offers</strong></div>
        <div className="home-benefit"><img src="/features/f3.png" alt="" /><strong>Easy Online Shopping</strong></div>
        <div className="home-benefit"><img src="/features/f5.png" alt="" /><strong>Customer Happiness</strong></div>
      </section>

      <section className="home-product-section">
        <div className="home-section-heading"><h2>Our Signature Collection</h2><p>Discover gowns made to captivate</p></div>
        <div className="home-product-grid">{signature.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div>
        <div className="home-view-all"><Link to="/shop">View all collections</Link></div>
      </section>

      <section className="home-service-banner">
        <div><span>REPAIR SERVICE</span><h2>A Little More <em>Glamour</em> - A Lot More Elegance</h2><Link to="/contact">Explore More</Link></div>
      </section>

      <section className="home-product-section home-arrivals">
        <div className="home-section-heading"><h2>New Arrivals</h2></div>
        <div className="home-product-grid">{arrivals.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div>
      </section>

      <section className="home-promo-two">
        <Link className="home-promo-card home-promo-bridal" to="/shop"><span>CRAZY DEALS</span><h2>Discover Your Dream Gown</h2><small>The best classic dress for your special day</small><b>Learn More</b></Link>
        <Link className="home-promo-card home-promo-evening" to="/shop"><span>SPRING / SUMMER</span><h2>The Bridal Edit</h2><small>Timeless looks for unforgettable celebrations</small><b>Collections</b></Link>
      </section>
      <section className="home-promo-three">
        <Link className="home-promo-small home-promo-party" to="/shop"><h3>Party Wear Collection</h3><p>Winter Collection · 50% OFF</p></Link>
        <Link className="home-promo-small home-promo-timeless" to="/shop"><h3>Timeless Bridal Elegance</h3><p>Autumn / Winter · 2026</p></Link>
        <Link className="home-promo-small home-promo-princess" to="/shop"><h3>Princess Gowns</h3><p>New Trendy Wear</p></Link>
      </section>

      <section className="home-newsletter elora-newsletter">
        <div><h2>A Little ELORA in Your Inbox</h2><p>Be the first to discover new collections, styling inspiration and <strong>exclusive offers.</strong></p></div>
        <NewsletterForm />
      </section>
    </main>
  );
}

function ProductDetails({ products, onAdd }) {
  const { slug } = useParams();
  const product = products.find((item) => item.id === slug || item.slug === slug);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");

  if (!product || product.sku !== "EL-SIG-001") {
    return <main className="content-page product-detail-page"><div className="empty-cart"><h1>Product details unavailable</h1><p>This demo product page is currently available for our first Signature Collection gown.</p><Link className="primary-button" to="/">Return to ELORA</Link></div></main>;
  }

  async function handleAdd() {
    if (!selectedSize) {
      setNotice("Please choose your size before adding this gown to your bag.");
      return;
    }
    setAdding(true);
    setNotice("");
    try {
      for (let index = 0; index < quantity; index += 1) await onAdd(product);
      setNotice(`Added to your bag. Selected size: ${selectedSize}. Please note: size selection is a product-page demo and is not yet saved as a cart variant.`);
    } catch (error) {
      setNotice(error.message || "Unable to add this gown right now.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <main className="content-page product-detail-page">
      <div className="product-detail-breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.name}</span></div>
      <section className="product-detail-layout">
        <div className="product-detail-gallery">
          <div className="product-detail-main-image"><img src={product.image} alt={product.name} /></div>
          <p className="product-image-caption">ELORA · Signature Collection</p>
        </div>
        <div className="product-detail-copy">
          <span className="eyebrow">ELORA SIGNATURE COLLECTION</span>
          <h1>{product.name}</h1>
          <p className="product-detail-price">{money(product.price)}</p>
          <p className="product-detail-description">{product.description || product.detail || "A beautifully considered statement piece from the ELORA Signature Collection."}</p>
          <div className="product-detail-rule" />
          <div className="product-detail-field">
            <div className="product-detail-label"><strong>Select size</strong><span>{selectedSize ? `Selected: ${selectedSize}` : "Choose your fit"}</span></div>
            <div className="product-size-options" role="group" aria-label="Available sizes">
              {["XS", "S", "M", "L", "XL", "XXL"].map((size) => <button type="button" key={size} className={selectedSize === size ? "selected" : ""} aria-pressed={selectedSize === size} onClick={() => { setSelectedSize(size); setNotice(""); }}>{size}</button>)}
            </div>
          </div>
          <div className="product-detail-field">
            <div className="product-detail-label"><strong>Quantity</strong><span>Maximum 5 for this demo</span></div>
            <div className="product-detail-quantity"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button><span>{quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(5, value + 1))}>+</button></div>
          </div>
          <button type="button" className="primary-button product-detail-add" onClick={handleAdd} disabled={adding}>{adding ? "Adding…" : "Add to Bag"}</button>
          {notice && <p className="product-detail-notice" role="status">{notice}</p>}
          <div className="product-detail-rule" />
          <div className="product-specifications">
            <h2>Product details</h2>
            <dl>
              <div><dt>Colour</dt><dd>Ivory white</dd></div>
              <div><dt>Fabric</dt><dd>Premium net with satin lining (demo specification)</dd></div>
              <div><dt>Embellishment</dt><dd>Sequin and thread embroidery (demo specification)</dd></div>
              <div><dt>Silhouette</dt><dd>Full-length flared lehenga</dd></div>
              <div><dt>Care</dt><dd>Professional dry clean recommended</dd></div>
            </dl>
            <p className="product-detail-disclaimer">Fabric and care information is illustrative demo content and should be confirmed before presenting this as a real product specification.</p>
          </div>
        </div>
      </section>
      <div className="product-detail-back"><Link to="/shop">Continue exploring the collection</Link></div>
    </main>
  );
}

function Shop({ products, onAdd, catalogStatus }) {
  const [page, setPage] = useState(1);
  const pageSize = 12;
  // The original Shop page begins with the 12 gowns shown in shop.html (b1-b4, c1-c8).
  // Keep the remaining catalogue available on page 2.
  const shopProducts = [...products]
    .filter((product) => /^(EL-HOME-0(0[1-9]|1[0-2])|EL-SHOP2-\d{3})$/.test(product.sku || ""))
    .sort((a, b) => String(a.sku).localeCompare(String(b.sku), undefined, { numeric: true }));
  const pageCount = Math.max(1, Math.ceil(shopProducts.length / pageSize));
  const visibleProducts = shopProducts.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);
  return (
    <main className="content-page shop-page">
      <section className="shop-banner" aria-label="ELORA shop collection banner" />
      <section className="shop-catalog" aria-label="Shop ELORA gowns">
        <div className="product-grid shop-product-grid">
          {visibleProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} shopCard />)}
        </div>
        {catalogStatus === "fallback" && <p className="catalog-note" role="status">Preview collection · Live catalogue will appear when the API is connected.</p>}
        {pageCount > 1 && <nav className="shop-pagination" aria-label="Collection pages">
          {page > 1 && <button type="button" aria-label="Previous page" onClick={() => { setPage(page - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>←</button>}
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} type="button" className={page === number ? "active" : ""} aria-current={page === number ? "page" : undefined} onClick={() => { setPage(number); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{number}</button>)}
          {page < pageCount && <button type="button" aria-label="Next page" onClick={() => { setPage(page + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>→</button>}
        </nav>}
      </section>
      <section className="shop-newsletter elora-newsletter">
        <div><h2>Sign Up for Newsletter</h2><p>Get E-Mail updates about our latest shop and <strong>special offers.</strong></p></div>
        <NewsletterForm />
      </section>
    </main>
  );
}

function Cart({ cart, onQuantity, onRemove, user }) {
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
          <aside className="order-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Shipping</span><strong>Calculated at checkout</strong></div><div className="summary-total"><span>Total</span><strong>{money(subtotal)}</strong></div><Link className="primary-button checkout-button" to={user ? "/checkout" : "/login"}>{user ? "Continue to checkout" : "Sign in to checkout"}</Link><p>Cash on delivery is currently available. Online payments will be added after payment verification is implemented.</p></aside>
        </div>
      )}
    </main>
  );
}

const journalStories = [
  {
    image: "/blog/b1.jpg",
    title: "The Art of Bridal Elegance",
    description: "Explore timeless bridal silhouettes, delicate lace and thoughtful details that make a wedding look feel uniquely yours. From the first fitting to the final finishing touch, discover inspiration for a celebration that stays beautiful in every photograph."
  },
  {
    image: "/blog/b2.jpg",
    title: "Finding Your Perfect Princess Gown",
    description: "Dreaming of a fairytale entrance? Learn how to choose a princess gown that balances a statement silhouette with comfort, movement and the details that reflect your personal style."
  },
  {
    image: "/blog/b3.jpg",
    title: "Inside the World of Couture",
    description: "Step inside the world of couture, where skilled hands transform fine fabrics into extraordinary pieces. Discover the artistry behind embroidery, beadwork, draping and the finishing details of a beautifully crafted gown."
  },
  {
    image: "/blog/b4.jpg",
    title: "The Magic of Evening Wear",
    description: "From special celebrations to grand evening occasions, find inspiration for choosing an elegant gown. Explore flattering silhouettes, refined colours and styling details that make every special moment memorable."
  },
  {
    image: "/blog/b5.jpg",
    title: "The Beauty Behind Every Detail",
    description: "True luxury lives in the details. Take a closer look at delicate embellishments, intricate stitching, fine lace and careful finishing that bring character and lasting beauty to every gown."
  }
];

function Journal() {
  return (
    <main className="journal-page">
      <section className="journal-banner">
        <div>
          <h1>#ELORAJOURNAL</h1>
          <p>Inspiration, styling tips and stories from the world of couture.</p>
        </div>
      </section>
      <section className="journal-stories" aria-label="ELORA journal stories">
        {journalStories.map((story) => (
          <article className="journal-story" key={story.title}>
            <div className="journal-story-image"><img src={story.image} alt={story.title} /></div>
            <div className="journal-story-copy">
              <h2>{story.title}</h2>
              <p>{story.description}</p>
              <a href="#journal-story">Read Story</a>
            </div>
          </article>
        ))}
      </section>
      <section className="shop-newsletter journal-newsletter elora-newsletter">
        <div><h2>Sign Up for Newsletter</h2><p>Get E-Mail updates about our latest shop and <strong>special offers.</strong></p></div>
        <NewsletterForm />
      </section>
    </main>
  );
}

function OurStory() {
  const benefits = [
    { image: "/features/f2.png", label: "Complimentary Shipping" },
    { image: "/features/f4.png", label: "Exclusive Offers" },
    { image: "/features/f6.png", label: "Personal Assistance" },
    { image: "/features/f1.png", label: "Easy Online Shopping" },
    { image: "/features/f3.png", label: "Special Collection Offers" },
    { image: "/features/f5.png", label: "Customer Happiness" }
  ];

  return (
    <main className="our-story-page">
      <section className="our-story-hero">
        <div>
          <h1>Our Story</h1>
          <p>Thoughtfully crafted elegance for life's unforgettable moments.</p>
        </div>
      </section>

      <section className="our-story-intro">
        <img src="/about/a6.jpg" alt="ELORA bridal couture and gown craftsmanship" />
        <div className="our-story-copy">
          <span className="our-story-eyebrow">THE WORLD OF ELORA</span>
          <h2>Elegance for Every Unforgettable Moment</h2>
          <p>At ELORA, we believe a special dress is more than something you wear. It is part of a memory you carry with you.</p>
          <p>Inspired by timeless romance and modern femininity, our world celebrates the beauty of bridal gowns, graceful princess silhouettes and sophisticated evening wear. From delicate lace and intricate embroidery to flowing tulle and considered finishing, every detail is chosen to make an impression that feels personal.</p>
          <p>Whether you are preparing for your wedding, engagement, reception or a celebration close to your heart, ELORA is here to help you find a look that feels unmistakably yours.</p>
          <blockquote>“Effortless elegance. Every special moment.”</blockquote>
        </div>
      </section>

      <section className="our-story-benefits" aria-label="ELORA shopping benefits">
        {benefits.map((benefit) => (
          <div className="our-story-benefit" key={benefit.label}>
            <img src={benefit.image} alt="" />
            <h3>{benefit.label}</h3>
          </div>
        ))}
      </section>

      <section className="shop-newsletter elora-newsletter">
        <div><h2>Sign Up for Newsletter</h2><p>Get E-Mail updates about our latest shop and <strong>special offers.</strong></p></div>
        <NewsletterForm />
      </section>
    </main>
  );
}


function ContactPage() {
  const [contactSent, setContactSent] = useState(false);

  function submitContact(event) {
    event.preventDefault();
    setContactSent(true);
    event.currentTarget.reset();
  }

  const supportTeam = [
    {
      name: "Isabella Rose",
      role: "Bridal Styling Consultant",
      phone: "+1 (202) 555-0101",
      email: "isabella.rose@example.com",
      image: "https://raw.githubusercontent.com/Janani-Shakthi/ELORA-Ecommerce/feature/react-migration/img/people/1.png"
    },
    {
      name: "Daniel Hayes",
      role: "Order Support Executive",
      phone: "+1 (202) 555-0102",
      email: "daniel.hayes@example.com",
      image: "https://raw.githubusercontent.com/Janani-Shakthi/ELORA-Ecommerce/feature/react-migration/img/people/2.png"
    },
    {
      name: "Sophia Bennett",
      role: "Customer Care Specialist",
      phone: "+1 (202) 555-0103",
      email: "sophia.bennett@example.com",
      image: "https://raw.githubusercontent.com/Janani-Shakthi/ELORA-Ecommerce/feature/react-migration/img/people/3.png"
    }
  ];

  return (
    <main className="content-page contact-editorial-page">
      <section className="page-heading">
        <span className="eyebrow">WE ARE HERE TO HELP</span>
        <h1>Let's Connect</h1>
        <p>For collection enquiries and customer care, our team is here to help you find your perfect dress.</p>
      </section>

      <section className="contact-details-section" aria-labelledby="contact-help-heading">
        <div className="contact-details-copy">
          <span className="contact-eyebrow">GET IN TOUCH</span>
          <h2 id="contact-help-heading">How Can We Help?</h2>
          <h3>Customer Support</h3>
          <ul className="contact-detail-list">
            <li><span className="contact-detail-icon" aria-hidden="true">⌖</span><span>56 Glassford street, Glasgow G1 1UL Newyork</span></li>
            <li><span className="contact-detail-icon" aria-hidden="true">✉</span><span>contactExample.com</span></li>
            <li><span className="contact-detail-icon" aria-hidden="true">☎</span><a href="tel:+918228805114">(+91)8228805114</a></li>
            <li><span className="contact-detail-icon" aria-hidden="true">●</span><span>1 Gwanak-ro, Gwanak-gu, Seoul, South Korea</span></li>
          </ul>
        </div>
        <div className="contact-map-frame">
          <iframe
            title="Map showing Seoul National University, Gwanak Campus"
            src="https://www.google.com/maps?q=Seoul+National+University,+1+Gwanak-ro,+Gwanak-gu,+Seoul,+South+Korea&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </section>

      <section className="contact-form-section" aria-labelledby="contact-form-heading">
        <div className="contact-form-column">
          <span className="contact-eyebrow">Send Us a Message</span>
          <h2 id="contact-form-heading">We Love to hear from you!</h2>
          <form className="contact-form" onSubmit={submitContact}>
            <label className="contact-visually-hidden" htmlFor="contact-name">Your Name</label>
            <input id="contact-name" name="name" type="text" placeholder="Your Name" autoComplete="name" required />
            <label className="contact-visually-hidden" htmlFor="contact-email">E-mail</label>
            <input id="contact-email" name="email" type="email" placeholder="E-mail" autoComplete="email" required />
            <label className="contact-visually-hidden" htmlFor="contact-subject">Subject</label>
            <input id="contact-subject" name="subject" type="text" placeholder="subject" required />
            <label className="contact-visually-hidden" htmlFor="contact-message">Your Message</label>
            <textarea id="contact-message" name="message" rows="3" placeholder="Your Message" required />
            <button className="contact-submit-button" type="submit">Send Message</button>
            {contactSent && <p className="contact-form-status" role="status">Thank you for reaching out. This demo form has validated your message, but it is not connected to a mail service yet.</p>}
          </form>
        </div>
        <aside className="contact-support-column" aria-label="ELORA customer support team">
          {supportTeam.map((member) => (
            <article className="contact-support-card" key={member.name}>
              <img className="contact-support-photo" src={member.image} alt={member.name} />
              <div className="contact-support-copy">
                <h3>{member.name}</h3>
                <p>{member.role}</p>
                <p>Phone: {member.phone}</p>
                <p>Email: {member.email}</p>
              </div>
            </article>
          ))}
        </aside>
      </section>

      <section className="elora-newsletter contact-newsletter">
        <div><h2>A Little ELORA in Your Inbox</h2><p>Be the first to discover new collections, styling inspiration and <strong>exclusive offers.</strong></p></div>
        <NewsletterForm />
      </section>
    </main>
  );
}

function EditorialPage({ title, eyebrow, children, className = "" }) {
  return <main className={`content-page editorial-page ${className}`}><div className="page-heading"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{children}</div></main>;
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



function CheckoutPage({ cart, onOrderPlaced }) {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  useEffect(() => {
    fetch(API_BASE_URL + "/addresses", { credentials: "include" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to load delivery addresses.");
        return result.data;
      })
      .then((items) => {
        setAddresses(items);
        const preferred = items.find((item) => item.isDefault) || items[0];
        if (preferred) setAddressId(String(preferred.id));
      })
      .catch((error) => setMessage(error.message));
  }, []);

  async function placeOrder(event) {
    event.preventDefault();
    if (!addressId) { setMessage("Please add and select a delivery address."); return; }
    setBusy(true); setMessage("");
    try {
      if (paymentMethod === "COD") {
        const response = await fetch(API_BASE_URL + "/orders", {
          method: "POST", credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ addressId: Number(addressId) })
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to place your order.");
        onOrderPlaced();
        navigate("/orders/" + encodeURIComponent(result.data.orderNumber));
        return;
      }

      const response = await fetch(API_BASE_URL + "/payments/simulate", {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addressId: Number(addressId), method: paymentMethod })
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to complete the demo payment.");
      onOrderPlaced();
      navigate("/orders/" + encodeURIComponent(result.data.orderNumber));
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  function simulateFailure() {
    setMessage("Demo payment failed. No order was placed and your shopping bag is unchanged. You can try again.");
  }

  return <main className="content-page checkout-page">
    <div className="page-heading"><span className="eyebrow">THE FINAL DETAILS</span><h1>Checkout</h1><p>Review your delivery details before placing your ELORA order.</p></div>
    {cart.length === 0 ? <div className="empty-cart"><p>Your shopping bag is empty.</p><Link className="primary-button" to="/shop">Explore the collection</Link></div> : <div className="checkout-layout">
      <form className="checkout-address-card" onSubmit={placeOrder}>
        <div className="checkout-section-heading"><span className="eyebrow">STEP 01</span><h2>Delivery address</h2></div>
        {addresses.length === 0 ? <div className="address-empty"><p>You haven't saved a delivery address yet.</p><Link className="text-button" to="/account/addresses">Add a delivery address</Link></div> : <div className="checkout-address-options">
          {addresses.map((address) => <label className={String(address.id) === addressId ? "checkout-address-option selected" : "checkout-address-option"} key={address.id}>
            <input type="radio" name="addressId" value={address.id} checked={String(address.id) === addressId} onChange={(event) => setAddressId(event.target.value)} />
            <span><strong>{address.recipientName}</strong>{address.isDefault && <small>DEFAULT</small>}<span>{address.addressLine1}{address.addressLine2 ? ", " + address.addressLine2 : ""}</span><span>{address.city}, {address.state} {address.postalCode}, {address.country}</span><span>{address.phone}</span></span>
          </label>)}
          <Link className="text-button" to="/account/addresses">Manage saved addresses</Link>
        </div>}
        <div className="checkout-section-heading payment-heading"><span className="eyebrow">STEP 02</span><h2>Payment method</h2></div>
        <div className="payment-method-options">
          <label className={paymentMethod === "UPI" ? "payment-choice selected" : "payment-choice"}>
            <input type="radio" name="paymentMethod" value="UPI" checked={paymentMethod === "UPI"} onChange={() => setPaymentMethod("UPI")} />
            <span><strong>UPI</strong><small>Demo payment experience</small></span><span className="payment-tag">DEMO</span>
          </label>
          <label className={paymentMethod === "CARD" ? "payment-choice selected" : "payment-choice"}>
            <input type="radio" name="paymentMethod" value="CARD" checked={paymentMethod === "CARD"} onChange={() => setPaymentMethod("CARD")} />
            <span><strong>Credit / Debit card</strong><small>Demo payment experience</small></span><span className="payment-tag">DEMO</span>
          </label>
          <label className={paymentMethod === "NETBANKING" ? "payment-choice selected" : "payment-choice"}>
            <input type="radio" name="paymentMethod" value="NETBANKING" checked={paymentMethod === "NETBANKING"} onChange={() => setPaymentMethod("NETBANKING")} />
            <span><strong>Net banking</strong><small>Demo payment experience</small></span><span className="payment-tag">DEMO</span>
          </label>
          <label className={paymentMethod === "COD" ? "payment-choice selected" : "payment-choice"}>
            <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} />
            <span><strong>Cash on delivery</strong><small>Pay when your order arrives.</small></span><span className="payment-tag">AVAILABLE</span>
          </label>
        </div>
        {paymentMethod !== "COD" && <p className="demo-payment-note">Portfolio demonstration only — no payment gateway is connected and no money will be charged.</p>}
        {message && <p className="address-message" role="alert">{message}</p>}
        <button className="primary-button checkout-submit" type="submit" disabled={busy || !addresses.length}>{busy ? "Processing…" : paymentMethod === "COD" ? "Place order" : "Simulate successful payment"}</button>
        {paymentMethod !== "COD" && <button className="demo-failure-button" type="button" disabled={busy} onClick={simulateFailure}>Simulate failed payment</button>}
        <p className="checkout-disclaimer">This is a portfolio demo. Online payment success and failure are simulated locally; no real transactions take place.</p>
      </form>
      <aside className="order-summary checkout-summary"><h2>Your order</h2>{cart.map((item) => <div className="checkout-line" key={item.id}><span>{item.name} × {item.quantity}</span><strong>{money(Number(item.price) * item.quantity)}</strong></div>)}<div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Shipping</span><strong>Free</strong></div><div className="summary-total"><span>Total</span><strong>{money(subtotal)}</strong></div></aside>
    </div>}
  </main>;
}

function OrderDetailsPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("");
  const [cancelling, setCancelling] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(API_BASE_URL + "/orders/" + encodeURIComponent(orderNumber), { credentials: "include", signal: controller.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to find this order.");
        return result.data;
      })
      .then(setOrder)
      .catch((error) => { if (error.name !== "AbortError") setMessage(error.message); });
    return () => controller.abort();
  }, [orderNumber]);
  async function cancelOrder() {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setCancelling(true);
    setMessage("");
    try {
      const response = await fetch(API_BASE_URL + "/orders/" + encodeURIComponent(orderNumber) + "/cancel", {
        method: "POST", credentials: "include"
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to cancel this order.");
      setOrder((current) => ({ ...current, ...result.data }));
      setMessage(result.message || "Your order has been cancelled.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setCancelling(false);
    }
  }
  if (!order) return <main className="content-page"><div className="page-heading"><span className="eyebrow">ELORA ORDERS</span><h1>{message || "Loading your order…"}</h1><Link className="outline-button" to="/shop">Continue shopping</Link></div></main>;
  const address = order.shippingAddress || {};
  const canCancel = order.status === "PENDING" && order.paymentStatus === "COD";
  return <main className="content-page order-confirmation">
    <section className="confirmation-heading"><span className="confirmation-check">✓</span><span className="eyebrow">ORDER RECEIVED</span><h1>{order.status === "CANCELLED" ? "Your order has been cancelled." : "Thank you for choosing ELORA."}</h1><p>{order.status === "CANCELLED" ? "This order is no longer active." : "Your order has been placed successfully."}</p><strong>Order {order.orderNumber}</strong></section>
    <div className="confirmation-layout">
      <section className="confirmation-card"><h2>Order details</h2>{order.items.map((item) => <div className="confirmation-item" key={item.sku}><span>{item.productName} × {item.quantity}</span><strong>{money(Number(item.lineTotal))}</strong></div>)}<div className="confirmation-total"><span>Total</span><strong>{money(Number(order.grandTotal))}</strong></div><p className="order-status">Order status: {order.status} · Payment: Cash on delivery</p>{canCancel && <button className="remove-button order-detail-cancel" type="button" disabled={cancelling} onClick={cancelOrder}>{cancelling ? "Cancelling…" : "Cancel this order"}</button>}{message && <p className="address-message" role="status">{message}</p>}</section>
      <section className="confirmation-card"><h2>Delivering to</h2><strong>{address.recipientName}</strong><p>{address.addressLine1}{address.addressLine2 ? ", " + address.addressLine2 : ""}<br />{address.city}, {address.state} {address.postalCode}<br />{address.country}</p><p>{address.phone}</p></section>
    </div>
    <div className="center-action"><Link className="primary-button" to="/shop">Continue shopping</Link></div>
  </main>;
}

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  useEffect(() => {
    fetch(API_BASE_URL + "/orders", { credentials: "include" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Unable to load orders.");
        return result.data;
      })
      .then(setOrders)
      .catch((error) => setMessage(error.message));
  }, []);
  return <main className="content-page orders-page"><div className="page-heading"><span className="eyebrow">YOUR ELORA ACCOUNT</span><h1>Order history</h1><p>Every special piece, all in one place.</p></div>
    <section className="orders-list">{message && <p className="address-message">{message}</p>}{orders.length === 0 && !message ? <p className="address-empty">You haven't placed an order yet.</p> : orders.map((order) => <article className="order-history-card" key={order.orderNumber}><div><strong>{order.orderNumber}</strong><span>{new Date(order.createdAt).toLocaleDateString("en-IN")}</span></div><div><strong>{money(Number(order.grandTotal))}</strong><span>{order.status} · {order.paymentStatus}</span></div><Link className="text-button" to={"/orders/" + encodeURIComponent(order.orderNumber)}>View order</Link></article>)}</section>
  </main>;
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
  const initial = (user.fullName || "E").trim().charAt(0).toUpperCase();
  return (
    <main className="content-page account-page">
      <section className="account-card">
        <div className="account-card-heading">
          <span className="eyebrow">YOUR ELORA ACCOUNT</span>
          <span className="account-member-note">A little space for everything you love</span>
        </div>
        <div className="account-welcome">
          <div className="account-avatar" aria-hidden="true">{initial}</div>
          <div><h1>Welcome back, {user.fullName}</h1><p>Your personal details and shopping journey, all in one place.</p></div>
        </div>
        <section className="account-details" aria-label="Account details">
          <h2>Personal details</h2>
          <dl><div><dt>Full name</dt><dd>{user.fullName}</dd></div><div><dt>Email address</dt><dd>{user.email}</dd></div><div><dt>Phone number</dt><dd>{user.phone || "Not provided"}</dd></div></dl>
        </section>
        <section className="account-actions" aria-label="Account shortcuts">
          <Link className="account-action" to="/account/addresses"><span className="account-action-icon" aria-hidden="true">⌂</span><span><strong>Delivery addresses</strong><small>Manage your saved destinations</small></span><b aria-hidden="true">→</b></Link>
          <Link className="account-action" to="/orders"><span className="account-action-icon" aria-hidden="true">▤</span><span><strong>Order history</strong><small>See your past purchases</small></span><b aria-hidden="true">→</b></Link>
        </section>
        <div className="account-footer"><span>Thank you for choosing ELORA.</span><button className="account-signout" onClick={onLogout}>Sign out</button></div>
      </section>
    </main>
  );
}

function Footer() {
  return (
    <footer className="site-footer elora-original-footer">
      <div className="footer-brand"><Link to="/" aria-label="ELORA home"><img src="/mylogo.png" alt="ELORA" /></Link><p>Elegance, thoughtfully crafted for your most unforgettable moments.</p></div>
      <div className="footer-col"><h3>Explore</h3><Link to="/our-story">Our Story</Link><Link to="/shop">Shop Collections</Link><Link to="/journal">The Journal</Link><Link to="/shop">The Bridal Edit</Link></div>
      <div className="footer-col"><h3>Customer Care</h3><Link to="/contact">Contact Us</Link><Link to="/contact">Shipping &amp; Delivery</Link><Link to="/contact">Returns &amp; Exchanges</Link><Link to="/contact">FAQs &amp; Support</Link><Link to="/orders">Order &amp; Cart</Link></div>
      <div className="footer-col footer-social"><h3>Follow ELORA</h3><p>Discover our latest collections and style inspiration.</p><div className="footer-social-icons"><a href="https://www.instagram.com/" aria-label="Instagram">◎</a><a href="https://www.pinterest.com/" aria-label="Pinterest">℘</a><a href="https://www.facebook.com/" aria-label="Facebook">f</a></div></div>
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
  const [cartReady, setCartReady] = useState(false);
  const [cartNotice, setCartNotice] = useState("");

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
      .then((currentUser) => { if (!controller.signal.aborted) { setUser(currentUser); if (!currentUser) setCartReady(true); } })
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
      .catch((error) => { if (active) console.error(error); })
      .finally(() => { if (active) setCartReady(true); });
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
        setCartNotice(product.name + " added to your bag.");
      } catch (error) { setCartNotice(error.message); throw error; }
      return;
    }
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { ...product, quantity: 1 }];
    });
    setCartNotice(product.name + " added to your bag.");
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
    <ScrollToTop />
    <Header count={cartReady ? count : "…"} user={user} onLogout={logout} />
    {cartNotice && <div className="cart-toast" role="status"><span>{cartNotice}</span><Link to="/cart">View bag</Link><button type="button" aria-label="Dismiss notification" onClick={() => setCartNotice("")}>×</button></div>}
    <Routes>
      <Route path="/" element={<Home products={catalogProducts} onAdd={addToCart} />} />
      <Route path="/shop" element={<Shop products={catalogProducts} onAdd={addToCart} catalogStatus={catalogStatus} />} />
      <Route path="/product/:slug" element={<ProductDetails products={catalogProducts} onAdd={addToCart} />} />
      <Route path="/journal" element={<Journal />} />
      <Route path="/our-story" element={<OurStory />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/cart" element={<Cart cart={cart} onQuantity={changeQuantity} onRemove={removeFromCart} user={user} />} />
      <Route path="/checkout" element={user ? <CheckoutPage cart={cart} onOrderPlaced={() => setCart([])} /> : <AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="/orders" element={user ? <OrdersPage /> : <AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="/orders/:orderNumber" element={user ? <OrderDetailsPage /> : <AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="/login" element={<AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="/register" element={<AuthPage mode="register" onAuthenticated={setUser} />} />
      <Route path="/account" element={user ? <AccountPage user={user} onLogout={logout} /> : <AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="/account/addresses" element={user ? <AddressesPage /> : <AuthPage mode="login" onAuthenticated={setUser} />} />
      <Route path="*" element={<EditorialPage eyebrow="ELORA" title="Page not found"><Link className="primary-button" to="/">Return home</Link></EditorialPage>} />
    </Routes>
    <Footer />
  </>;
}
