import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CoffeeScene from '../components/CoffeeScene';
import ProductCard from '../components/ProductCard';
import { getCmsData } from './Admin';
import { useCart } from '../context/CartContext';

const MARQUEE_ITEMS = [
  '100% Specialty Espresso',
  'Iced Spanish Latte',
  'Morning Power Shake',
  'Authentic Karak Chai',
  'PSL Sixer Sandwich',
  'Free Hit Loaded Fries',
  'Mint Margarita',
  'Office & Tea Break Deals'
];

export default function Home() {
  const { addToCart } = useCart();
  const [cms, setCms] = useState(() => getCmsData());
  const { products, categories, specialCombos, shopConfig, heroSlides } = cms;

  useEffect(() => {
    const refresh = () => setCms(getCmsData());
    window.addEventListener('psl-cms-updated', refresh);
    return () => window.removeEventListener('psl-cms-updated', refresh);
  }, []);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const mainCategories = categories.filter((c) => c.id !== 'All');

  const handleAddCombo = (combo) => {
    const comboProduct = {
      id: combo.id,
      name: combo.title,
      category: 'Deals',
      description: combo.subtitle,
      price: combo.comboPrice,
      image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
      available: true
    };
    addToCart(comboProduct, 1, { label: 'Complete Deal', price: combo.comboPrice });
  };

  return (
    <div className="home-3d-shell">
      {/* Interactive Scroll-Choreographed 3D Coffee Cup, Steam & Floating Beans */}
      <CoffeeScene />

      <div className="home-3d-content">
        {/* 1. CINEMATIC 3D HERO */}
        <section className="scene-section" data-cup="hero">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-7">
                <div className="d-flex align-items-center gap-3 mb-4 reveal">
                  <div className="brand-logo-ring" style={{ width: '58px', height: '58px' }}>
                    <img
                      src={shopConfig.logo || '/logo.png'}
                      alt="PSL Coffee Bar Monogram"
                      className="rounded-circle w-100 h-100"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                  <span className="glass-chip">
                    <i className="bi bi-stars text-warning"></i>
                    Pour, Sip &amp; Leaf • Interactive 3D Experience
                  </span>
                </div>

                <h1 className="hero-display-title mb-4 reveal">
                  Crafted Coffee You Can{' '}
                  <span className="gold-gradient-text fst-italic">Almost Taste.</span>
                </h1>

                <p
                  className="lead mb-4 reveal"
                  style={{ color: 'rgba(244, 237, 226, 0.84)', maxWidth: '560px', fontSize: '1.12rem' }}
                >
                  Welcome to <strong className="text-white">{shopConfig.name}</strong> — your everyday café for rich
                  freshly pulled Espresso, creamy Cappuccinos, signature Iced Spanish Lattes, refreshing Margaritas, and
                  hearty snacks.
                </p>

                <div className="d-flex flex-wrap gap-3 mb-5 reveal">
                  <Link to="/menu" className="btn btn-psl-accent btn-lg px-4">
                    <i className="bi bi-cup-hot-fill me-2"></i>Explore Full Menu
                  </Link>
                  <a
                    href={`https://wa.me/${shopConfig.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-glass-light btn-lg px-4"
                  >
                    <i className="bi bi-whatsapp text-success me-2"></i>Order: {shopConfig.phoneDisplay}
                  </a>
                </div>

                <div className="row g-3 pt-4 border-top border-light border-opacity-10 reveal" style={{ maxWidth: '540px' }}>
                  <div className="col-4">
                    <div className="brand-serif fw-bold fs-2 gold-gradient-text">12+</div>
                    <div className="small opacity-75">Artisan Categories</div>
                  </div>
                  <div className="col-4">
                    <div className="brand-serif fw-bold fs-2 gold-gradient-text">{products.length}+</div>
                    <div className="small opacity-75">Fresh Menu Items</div>
                  </div>
                  <div className="col-4">
                    <div className="brand-serif fw-bold fs-2 gold-gradient-text">Instant</div>
                    <div className="small opacity-75">WhatsApp Ordering</div>
                  </div>
                </div>

                <div className="mt-5 reveal">
                  <span className="scroll-cue">
                    <span className="scroll-cue-dot"></span>
                    Scroll to rotate &amp; explore
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. SENSORY STORY SECTION (Cup glides to the left) */}
        <section className="scene-section" data-cup="story">
          <div className="container">
            <div className="row justify-content-end">
              <div className="col-lg-6">
                <div className="glass-panel p-4 p-md-5 reveal">
                  <span className="glass-chip mb-3">
                    <i className="bi bi-fire text-warning"></i> Our Craft &amp; Story
                  </span>
                  <h2 className="display-5 fw-bold text-white mb-3">
                    Welcome to PSL — <span className="gold-gradient-text">Your Everyday Café</span>
                  </h2>
                  <p className="mb-3" style={{ color: 'rgba(244, 237, 226, 0.85)' }}>
                    At PSL, we believe that great coffee is more than just a drink — it&apos;s an experience, a moment
                    of relaxation, and a reason to smile.
                  </p>
                  <p className="mb-4" style={{ color: 'rgba(244, 237, 226, 0.72)' }}>
                    From rich, freshly prepared Espresso and velvety Cappuccino to our signature Spanish Lattes,
                    refreshing Margaritas, flavorful shakes, and delicious food, we bring together quality, taste, and
                    creativity under one roof.
                  </p>

                  <div className="row g-3 mb-4">
                    <div className="col-sm-6">
                      <div className="p-3 rounded-4" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(212,175,55,0.22)' }}>
                        <div className="fw-bold text-warning mb-1">
                          <i className="bi bi-droplet-half me-2"></i>Velvet Crema
                        </div>
                        <div className="small opacity-75">Precision-pulled espresso with micro-foamed milk.</div>
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="p-3 rounded-4" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(212,175,55,0.22)' }}>
                        <div className="fw-bold text-warning mb-1">
                          <i className="bi bi-lightning-charge-fill me-2"></i>Fresh to Order
                        </div>
                        <div className="small opacity-75">Every shake, sandwich, and snack prepared fresh.</div>
                      </div>
                    </div>
                  </div>

                  <Link to="/about" className="btn btn-psl-accent px-4">
                    Discover Our Story <i className="bi bi-arrow-right ms-2"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. INFINITE SENSORY MARQUEE */}
        <section className="py-4" data-cup="marquee">
          <div className="marquee-band">
            <div className="marquee-track">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span className="marquee-item" key={idx}>
                  {item}
                  <i className="bi bi-diamond-fill text-warning" style={{ fontSize: '0.55rem' }}></i>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 4. FOUR EXPERIENCE PILLARS (From PSL Sliders) */}
        <section className="scene-section-compact" data-cup="pillars">
          <div className="container">
            <div className="row mb-5">
              <div className="col-lg-7 reveal">
                <span className="glass-chip mb-3">The PSL Standard</span>
                <h2 className="display-5 fw-bold text-white mb-2">
                  Four Pillars of <span className="gold-gradient-text">Every Visit</span>
                </h2>
                <p style={{ color: 'rgba(244, 237, 226, 0.72)' }}>
                  Every cup and plate is crafted to deliver warmth, aroma, and memorable café moments.
                </p>
              </div>
            </div>

            <div className="row g-4">
              {heroSlides.map((slide, index) => (
                <div className="col-md-6 col-lg-3 reveal" key={slide.id}>
                  <div className="glass-panel p-4 h-100 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span
                        className="brand-serif fw-bold fs-3 gold-gradient-text"
                        style={{ lineHeight: 1 }}
                      >
                        0{index + 1}
                      </span>
                      <i className="bi bi-cup-hot text-warning opacity-75 fs-4"></i>
                    </div>
                    <h4 className="fw-bold text-white mb-2">{slide.title}</h4>
                    <p className="small mb-0 flex-grow-1" style={{ color: 'rgba(244, 237, 226, 0.75)' }}>
                      {slide.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. SIGNATURE MENU HIGHLIGHTS & CATEGORIES */}
        <section className="scene-section-compact" data-cup="menu">
          <div className="container">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 reveal">
              <div>
                <span className="glass-chip mb-2">Handpicked Favorites</span>
                <h2 className="display-5 fw-bold text-white mb-0">
                  Signature <span className="gold-gradient-text">Menu Highlights</span>
                </h2>
              </div>
              <Link to="/menu" className="btn btn-psl-accent mt-3 mt-md-0 px-4">
                Browse All {products.length} Items <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>

            {/* Category Quick Pills */}
            <div className="d-flex flex-wrap gap-2 mb-5 reveal">
              {mainCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/menu?category=${encodeURIComponent(cat.id)}`}
                  className="btn btn-glass-light btn-sm px-3 py-2 d-inline-flex align-items-center gap-2"
                >
                  <i className={`bi ${cat.icon} text-warning`}></i>
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>

            {/* Featured Cards */}
            <div className="row g-4">
              {featuredProducts.map((product) => (
                <div className="col-sm-6 col-lg-4 reveal" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. EXCLUSIVE COMBO DEALS */}
        <section className="scene-section-compact" data-cup="deals">
          <div className="container">
            <div className="text-center mb-5 reveal">
              <span className="glass-chip mb-3">
                <i className="bi bi-gift-fill text-warning"></i> Exclusive Combos
              </span>
              <h2 className="display-5 fw-bold text-white">
                Special <span className="gold-gradient-text">Office &amp; Tea Break Deals</span>
              </h2>
              <p className="mx-auto mb-0" style={{ maxWidth: '560px', color: 'rgba(244, 237, 226, 0.74)' }}>
                Pair your favorite freshly brewed coffee with golden fries and crispy savouries at special combo prices.
              </p>
            </div>

            <div className="row g-4 justify-content-center">
              {specialCombos.map((combo) => (
                <div className="col-lg-5 reveal" key={combo.id}>
                  <div className="glass-panel p-4 p-md-5 h-100 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="badge rounded-pill bg-warning text-dark px-3 py-2 fw-bold">
                        {combo.badge}
                      </span>
                      {combo.originalPrice && (
                        <span className="text-decoration-line-through small opacity-50">
                          {shopConfig.currency} {combo.originalPrice}
                        </span>
                      )}
                    </div>
                    <h3 className="fw-bold text-white mb-3">{combo.title}</h3>
                    {combo.items ? (
                      <ul className="list-unstyled mb-4 flex-grow-1">
                        {combo.items.map((item, i) => (
                          <li key={i} className="mb-2 d-flex align-items-center gap-2" style={{ color: 'rgba(244, 237, 226, 0.88)' }}>
                            <i className="bi bi-check2-circle text-warning"></i>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="small opacity-75 flex-grow-1 mb-4">{combo.subtitle}</p>
                    )}

                    <div className="d-flex justify-content-between align-items-center pt-3 border-top border-light border-opacity-10">
                      <div>
                        <span className="small opacity-60 d-block">Combo Price</span>
                        <span className="brand-serif fs-2 fw-bold gold-gradient-text">
                          {shopConfig.currency} {combo.comboPrice}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-psl-accent px-4"
                        onClick={() => handleAddCombo(combo)}
                      >
                        <i className="bi bi-cart-plus me-2"></i>Add Deal
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. FINAL CTA & WHATSAPP CONCIERGE (Cup centers beneath) */}
        <section className="scene-section-compact pb-5" data-cup="visit">
          <div className="container">
            <div className="glass-panel p-4 p-md-5 text-center mx-auto reveal" style={{ maxWidth: '820px' }}>
              <div className="brand-logo-ring mx-auto mb-3" style={{ width: '82px', height: '82px' }}>
                <img
                  src={shopConfig.logo || '/logo.png'}
                  alt="PSL Coffee Bar"
                  className="rounded-circle w-100 h-100"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <span className="glass-chip mb-3">Pour • Sip • Stay</span>
              <h2 className="display-5 fw-bold text-white mb-3">
                Ready for Your Next <span className="gold-gradient-text">Fresh Pour?</span>
              </h2>
              <p className="mx-auto mb-4" style={{ maxWidth: '560px', color: 'rgba(244, 237, 226, 0.8)' }}>
                Order directly via WhatsApp in seconds or browse our full interactive menu of {products.length} items.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-3">
                <a
                  href={`https://wa.me/${shopConfig.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-lg px-4"
                >
                  <i className="bi bi-whatsapp me-2"></i>WhatsApp {shopConfig.phoneDisplay}
                </a>
                <Link to="/menu" className="btn btn-psl-accent btn-lg px-4">
                  <i className="bi bi-journal-richtext me-2"></i>Open Full Menu
                </Link>
                <Link to="/contact" className="btn btn-glass-light btn-lg px-4">
                  Contact &amp; Hours
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
