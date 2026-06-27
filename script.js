/* =============================================
   KOVAI ROYAL BIRIYANI — MAIN SCRIPT
   ============================================= */

// ---- PETPOOJA CONFIG ----
// ⚠️ Replace these with your actual Petpooja credentials
const PETPOOJA_APP_KEY    = "YOUR_PETPOOJA_APP_KEY";
const PETPOOJA_APP_SECRET = "YOUR_PETPOOJA_APP_SECRET";
const PETPOOJA_ACCESS_TOKEN = "YOUR_PETPOOJA_ACCESS_TOKEN";

// Backend URL (your Flask server)
// When running locally: http://localhost:5000
// When deployed: your server URL
const BACKEND_URL = "http://localhost:5000";

// ============================================
// NAVBAR SCROLL EFFECT
// ============================================
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  const scrollBtn = document.getElementById('scrollTopBtn');

  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  if (window.scrollY > 400) {
    scrollBtn.classList.add('visible');
  } else {
    scrollBtn.classList.remove('visible');
  }
});

// ============================================
// SMOOTH SCROLL TO SECTION
// ============================================
function scrollToSection(sectionId) {
  const el = document.getElementById(sectionId);
  if (!el) return;

  const navbarHeight = document.getElementById('navbar').offsetHeight;
  const top = el.getBoundingClientRect().top + window.scrollY - navbarHeight;

  window.scrollTo({ top, behavior: 'smooth' });

  // Close mobile menu if open
  document.getElementById('navLinks').classList.remove('open');
}

// ============================================
// HAMBURGER MENU TOGGLE
// ============================================
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

// ============================================
// SCROLL ANIMATION (fade-in on scroll)
// ============================================
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.1 }
  );

  // Attach fade-in to sections
  const targets = document.querySelectorAll(
    '.about-section, .menu-section, .reviews-section, .location-section, .footer-section, .menu-card, .review-card, .order-card, .location-info-card, .map-embed'
  );

  targets.forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
  });
}

// ============================================
// PETPOOJA ORDER MODAL
// ============================================
let cart = [];

function openOrderModal() {
  const modal = document.getElementById('orderModal');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  fetchPetpoojaMenu();
}

function closeOrderModal() {
  const modal = document.getElementById('orderModal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

function closeOrderModalOutside(event) {
  if (event.target === document.getElementById('orderModal')) {
    closeOrderModal();
  }
}

// Fetch menu from Petpooja via your Flask backend
async function fetchPetpoojaMenu() {
  const menuContainer = document.getElementById('menuItems');
  menuContainer.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Fetching menu from kitchen...</div>';

  try {
    const res = await fetch(`${BACKEND_URL}/api/menu`);
    const data = await res.json();

    if (data.error && !data.categories) {
      menuContainer.innerHTML = `<p style="color:#e00;text-align:center;">Could not load menu: ${data.error}</p>`;
      return;
    }

    renderCategorisedMenu(data.categories || []);

  } catch (err) {
    console.warn("Backend not reachable, showing fallback menu:", err);
    renderCategorisedMenu(getFallbackCategorisedMenu());
  }
}

function renderCategorisedMenu(categories) {
  const menuContainer = document.getElementById('menuItems');

  if (!categories.length) {
    menuContainer.innerHTML = '<p style="text-align:center;color:#888;">No menu items found.</p>';
    return;
  }

  let html = '';
  categories.forEach(cat => {
    html += `<div class="modal-category-title">${cat.category}</div>`;
    cat.items.forEach(item => {
      const vegDot = item.is_veg
        ? '<span class="veg-dot"></span>'
        : '<span class="nonveg-dot"></span>';
      html += `
        <div class="menu-item-row">
          <div class="item-info">
            ${vegDot}
            <div>
              <div class="item-name">${item.name}</div>
              ${item.description ? `<div class="item-desc">${item.description}</div>` : ''}
            </div>
          </div>
          <div class="item-right">
            <div class="item-price">₹${item.price}</div>
            <button class="add-btn" onclick="addToCart('${item.id}', '${item.name}', ${item.price})">+</button>
          </div>
        </div>
      `;
    });
  });

  menuContainer.innerHTML = html;
  document.getElementById('cartSection').style.display = 'block';
  updateCartDisplay();
}

function getFallbackCategorisedMenu() {
  return [
    {
      category: "Biriyani",
      items: [
        { id: "1", name: "Chennai Biriyani",  price: 220, is_veg: false },
        { id: "2", name: "Dindigul Biriyani", price: 200, is_veg: false },
        { id: "3", name: "Ambur Biriyani",    price: 190, is_veg: false },
      ]
    },
    {
      category: "Dosa",
      items: [
        { id: "4",  name: "Chicken Curry Dosa",    price: 120, is_veg: false },
        { id: "7",  name: "Mutton Curry Dosa",     price: 150, is_veg: false },
        { id: "10", name: "Kal Dosa",              price:  80, is_veg: true  },
        { id: "11", name: "Set Dosa & Vada Curry", price: 100, is_veg: true  },
      ]
    },
    {
      category: "Tiffin",
      items: [
        { id: "5", name: "Idli (2 pieces)",     price: 60, is_veg: true },
        { id: "6", name: "Appam (2 pieces)",    price: 70, is_veg: true },
        { id: "9", name: "Idiappam (2 pieces)", price: 70, is_veg: true },
      ]
    },
    {
      category: "Breads",
      items: [
        { id: "8",  name: "Chappathi", price: 40, is_veg: true },
        { id: "12", name: "Parotta",   price: 50, is_veg: true },
      ]
    }
  ];
}

function addToCart(id, name, price) {
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }
  updateCartDisplay();

  // Pulse animation on button
  const btns = document.querySelectorAll('.add-btn');
  btns.forEach(btn => {
    if (btn.getAttribute('onclick').includes(`'${id}'`)) {
      btn.style.transform = 'scale(1.3)';
      setTimeout(() => btn.style.transform = '', 200);
    }
  });
}

function updateCartDisplay() {
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');

  if (!cart.length) {
    cartItems.innerHTML = '<p style="color:#888;font-size:0.88rem;">No items added yet.</p>';
    cartTotal.textContent = '0';
    return;
  }

  let total = 0;
  cartItems.innerHTML = cart.map(item => {
    total += item.price * item.qty;
    return `
      <div class="cart-row">
        <span>${item.name} × ${item.qty}</span>
        <span>₹${item.price * item.qty}
          <button onclick="removeFromCart('${item.id}')" style="background:none;border:none;color:#e00;cursor:pointer;margin-left:8px;font-size:0.85rem;">✕</button>
        </span>
      </div>
    `;
  }).join('');
  cartTotal.textContent = total;
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  updateCartDisplay();
}

async function placeOrder() {
  const name    = document.getElementById('customerName').value.trim();
  const phone   = document.getElementById('customerPhone').value.trim();
  const address = document.getElementById('customerAddress').value.trim();

  if (!name || !phone || !address) {
    alert('Please fill in your name, phone, and delivery address.');
    return;
  }

  if (!cart.length) {
    alert('Your cart is empty! Please add items.');
    return;
  }

  const statusDiv = document.getElementById('orderStatus');
  statusDiv.style.display = 'block';
  statusDiv.style.background = '#fffbea';
  statusDiv.style.color = '#b45309';
  statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Placing your order...';

  const orderData = {
    customer: { name, phone, address },
    items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
    total: cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  };

  try {
    const res = await fetch(`${BACKEND_URL}/api/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    const data = await res.json();

    if (data.success) {
      statusDiv.style.background = '#f0fdf4';
      statusDiv.style.color = '#16a34a';
      statusDiv.innerHTML = `
        <i class="fas fa-check-circle" style="font-size:2rem;display:block;margin-bottom:12px;"></i>
        <strong>Order Placed Successfully!</strong><br>
        Order ID: <strong>${data.order_id || 'KRB-' + Date.now()}</strong><br>
        <small>We'll deliver to you at ${address}. Thank you, ${name}! 🍛</small>
      `;
      cart = [];
      updateCartDisplay();
    } else {
      throw new Error(data.message || 'Order failed');
    }
  } catch (err) {
    statusDiv.style.background = '#fef2f2';
    statusDiv.style.color = '#dc2626';
    statusDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${err.message || 'Something went wrong. Please call us directly.'}`;
  }
}

// ============================================
// ACTIVE NAV LINK ON SCROLL
// ============================================
function updateActiveNavOnScroll() {
  const sections = ['home', 'about', 'menu', 'location', 'contact'];
  const navHeight = document.getElementById('navbar').offsetHeight;

  let current = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top - navHeight - 10 <= 0) {
      current = id;
    }
  });

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.style.color = '';
    if (link.getAttribute('onclick').includes(`'${current}'`)) {
      link.style.color = 'var(--gold)';
    }
  });
}

window.addEventListener('scroll', updateActiveNavOnScroll, { passive: true });

// ============================================
// INIT
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  updateActiveNavOnScroll();

  console.log(
    '%c🍛 Kovai Royal Biriyani — Website Loaded!',
    'color:#D4AF37; font-size:16px; font-weight:bold; background:#1A0A00; padding:8px 16px; border-radius:8px;'
  );
});